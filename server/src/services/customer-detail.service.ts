import {
  FieldStorageKind,
  type CompanyCustomerField,
  type Customer,
  type CustomerAttribute,
  type CustomerConsent,
} from "../generated/prisma/client.js";
import { ApiError, ApiErrors44 } from "../lib/api-error-codes.js";
import { findCompanyCustomerFields } from "../repositories/company-list-column.repository.js";
import {
  companyExists,
  findCustomerByIdForCompany,
} from "../repositories/customer.repository.js";

/** 편집·상세용 flat raw 값. 정의된 fieldKey 중 값이 있는 키만 포함 */
export type CustomerDetailResult = {
  id: string;
} & Record<string, string>;

function readCoreRaw(
  customer: Customer,
  coreColumn: string | null,
): string | null {
  if (!coreColumn) {
    return null;
  }
  switch (coreColumn) {
    case "name":
      return customer.name;
    case "email":
      return customer.email;
    case "phone":
      return customer.phone;
    case "externalId":
      return customer.externalId;
    case "status":
      return customer.status;
    default:
      return null;
  }
}

function isPresent(raw: string | null | undefined): raw is string {
  return raw !== null && raw !== undefined && raw !== "";
}

function resolveFieldRaw(
  customer: Customer & { attributes: CustomerAttribute[]; consents: CustomerConsent[] },
  field: CompanyCustomerField,
  attrByKey: Map<string, string | null | undefined>,
  consentByChannel: Map<string, string>,
): string | null {
  if (field.storageKind === FieldStorageKind.CORE) {
    return readCoreRaw(customer, field.coreColumn);
  }
  if (field.storageKind === FieldStorageKind.ATTRIBUTE) {
    return attrByKey.get(field.fieldKey) ?? null;
  }
  if (field.storageKind === FieldStorageKind.CONSENT) {
    const channel = field.consentChannel;
    if (!channel) {
      return null;
    }
    return consentByChannel.get(channel) ?? null;
  }
  return null;
}

function buildCustomerDetail(
  customer: Customer & { attributes: CustomerAttribute[]; consents: CustomerConsent[] },
  fieldDefs: CompanyCustomerField[],
): CustomerDetailResult {
  const attrByKey = new Map(
    customer.attributes.map((a) => [a.key, a.value] as const),
  );
  const consentByChannel = new Map(
    customer.consents.map((c) => [c.channel, c.status] as const),
  );

  const out: CustomerDetailResult = { id: customer.id };

  for (const field of fieldDefs) {
    const raw = resolveFieldRaw(customer, field, attrByKey, consentByChannel);
    if (!isPresent(raw)) {
      continue;
    }
    out[field.fieldKey] = raw;
  }

  return out;
}

export async function getCompanyCustomerDetail(
  companyId: string,
  customerId: string,
): Promise<CustomerDetailResult> {
  const trimmedId = customerId.trim();
  if (trimmedId === "") {
    throw new ApiError(ApiErrors44.customerNotFound);
  }

  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const [customer, fieldDefs] = await Promise.all([
    findCustomerByIdForCompany(companyId, trimmedId),
    findCompanyCustomerFields(companyId),
  ]);

  if (!customer) {
    throw new ApiError(ApiErrors44.customerNotFound);
  }

  return buildCustomerDetail(customer, fieldDefs);
}