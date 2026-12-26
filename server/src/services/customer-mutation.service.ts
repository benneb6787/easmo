import { FieldStorageKind } from "../generated/prisma/client.js";
import { generateOpaqueNumericCustomerId } from "../lib/generate-customer-id.js";
import { ApiError, ApiErrors40, ApiErrors44, ApiErrors49 } from "../lib/api-error-codes.js";
import { findCompanyCustomerFields } from "../repositories/company-list-column.repository.js";
import { findCompanyPolicy } from "../repositories/company-policy.repository.js";
import {
  companyExists,
  createCustomerWithRelations,
  findCustomerByExternalIdForCompany,
  findCustomerByIdForCompany,
  updateCustomerWithRelations,
} from "../repositories/customer.repository.js";
import {
  assertCreateRequiredFields,
  buildCustomerWritePlan,
  type CustomerFieldWriteInput,
  resolveExternalIdForWrite,
} from "./customer-field-write.js";
import {
  getCompanyCustomerDetail,
  type CustomerDetailResult,
} from "./customer-detail.service.js";

async function assertIdentifierUnique(
  companyId: string,
  externalId: string,
  excludeCustomerId?: string,
) {
  const dup = await findCustomerByExternalIdForCompany(
    companyId,
    externalId,
    excludeCustomerId,
  );
  if (dup) {
    throw new ApiError(ApiErrors49.customerIdentifierDuplicate);
  }
}

export async function createCompanyCustomer(
  companyId: string,
  body: CustomerFieldWriteInput,
): Promise<CustomerDetailResult> {
  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const [fieldDefs, policy] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyPolicy(companyId),
  ]);

  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";
  if (identifierFieldKey === "") {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const plan = buildCustomerWritePlan(body, fieldDefs, { mode: "create" });
  assertCreateRequiredFields(identifierFieldKey, fieldDefs, body, plan);

  const externalId = resolveExternalIdForWrite(
    identifierFieldKey,
    fieldDefs,
    plan,
    body,
  );
  await assertIdentifierUnique(companyId, externalId);

  if (plan.core.externalId === undefined) {
    plan.core.externalId = externalId;
  }

  const name = plan.core.name;
  if (!name) {
    throw new ApiError(ApiErrors40.customerFieldRequired);
  }

  let customerId = generateOpaqueNumericCustomerId();
  for (let attempt = 0; attempt < 5; attempt++) {
    const exists = await findCustomerByIdForCompany(companyId, customerId);
    if (!exists) {
      break;
    }
    customerId = generateOpaqueNumericCustomerId();
  }

  await createCustomerWithRelations({
    companyId,
    customerId,
    externalId,
    core: {
      name,
      ...(plan.core.email !== undefined ? { email: plan.core.email } : {}),
      ...(plan.core.phone !== undefined ? { phone: plan.core.phone } : {}),
    },
    attributes: plan.attributes,
    consents: plan.consents,
  });

  return getCompanyCustomerDetail(companyId, customerId);
}

export async function patchCompanyCustomer(
  companyId: string,
  customerId: string,
  body: CustomerFieldWriteInput,
): Promise<CustomerDetailResult> {
  const trimmedId = customerId.trim();
  if (trimmedId === "") {
    throw new ApiError(ApiErrors44.customerNotFound);
  }

  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const existing = await findCustomerByIdForCompany(companyId, trimmedId);
  if (!existing) {
    throw new ApiError(ApiErrors44.customerNotFound);
  }

  const [fieldDefs, policy] = await Promise.all([
    findCompanyCustomerFields(companyId),
    findCompanyPolicy(companyId),
  ]);

  const identifierFieldKey = policy?.customerIdentifierField?.trim() ?? "";
  const existingAttributeKeys = new Set(
    existing.attributes
      .filter((a) =>
        fieldDefs.some(
          (f) =>
            f.fieldKey === a.key &&
            f.storageKind === FieldStorageKind.ATTRIBUTE,
        ),
      )
      .map((a) => a.key),
  );

  const plan = buildCustomerWritePlan(body, fieldDefs, {
    mode: "patch",
    existingAttributeKeys,
  });

  const mergedCore = {
    name: plan.core.name ?? existing.name,
    email: plan.core.email !== undefined ? plan.core.email : existing.email,
    phone: plan.core.phone !== undefined ? plan.core.phone : existing.phone,
    externalId:
      plan.core.externalId !== undefined
        ? plan.core.externalId
        : existing.externalId,
  };

  const mergedBody: CustomerFieldWriteInput = { ...body };
  for (const field of fieldDefs) {
    if (
      field.fieldKey === identifierFieldKey &&
      !Object.hasOwn(body, identifierFieldKey)
    ) {
      const raw = readCoreForIdentifier(field, mergedCore, existing.externalId);
      if (raw !== null) {
        mergedBody[identifierFieldKey] = raw;
      }
    }
  }

  const externalId = resolveExternalIdForWrite(
    identifierFieldKey,
    fieldDefs,
    { ...plan, core: mergedCore },
    mergedBody,
  );

  if (externalId !== existing.externalId) {
    await assertIdentifierUnique(companyId, externalId, trimmedId);
  }

  if (plan.core.externalId === undefined) {
    plan.core.externalId = externalId;
  } else {
    plan.core.externalId = externalId;
  }

  await updateCustomerWithRelations({
    companyId,
    customerId: trimmedId,
    externalId,
    corePatch: plan.core,
    attributes: plan.attributes,
    attributeKeysToDelete: plan.attributeKeysToDelete,
    consents: plan.consents,
    existingConsents: existing.consents.map((c) => ({
      channel: c.channel,
      status: c.status,
    })),
  });

  return getCompanyCustomerDetail(companyId, trimmedId);
}

function readCoreForIdentifier(
  field: { fieldKey: string; coreColumn: string | null },
  core: {
    name: string;
    email: string | null;
    phone: string | null;
    externalId: string;
  },
  fallbackExternalId: string,
): string | null {
  const column = field.coreColumn ?? field.fieldKey;
  switch (column) {
    case "name":
      return core.name;
    case "email":
      return core.email;
    case "phone":
      return core.phone;
    case "externalId":
      return core.externalId ?? fallbackExternalId;
    default:
      return null;
  }
}