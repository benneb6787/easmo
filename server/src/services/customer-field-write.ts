import {
  ConsentStatus,
  FieldDataType,
  FieldStorageKind,
  type CompanyCustomerField,
  type ConsentChannel,
} from "../generated/prisma/client.js";
import { ApiError, ApiErrors40 } from "../lib/api-error-codes.js";
import { isCustomerListFixedFieldKey } from "../constants/customer-list-columns.js";

type FieldOption = { code: string; label: string };

export type CustomerFieldWriteInput = Record<string, string | null>;

export type CustomerCoreWrite = {
  name?: string;
  email?: string | null;
  phone?: string | null;
  externalId?: string;
};

export type CustomerAttributeWrite = {
  key: string;
  value: string;
};

export type CustomerConsentWrite = {
  channel: ConsentChannel;
  status: ConsentStatus;
};

export type CustomerWritePlan = {
  core: CustomerCoreWrite;
  attributes: CustomerAttributeWrite[];
  attributeKeysToDelete: string[];
  consents: CustomerConsentWrite[];
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseFieldOptions(raw: unknown): FieldOption[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const out: FieldOption[] = [];
  for (const item of raw) {
    if (
      typeof item === "object" &&
      item !== null &&
      typeof (item as FieldOption).code === "string" &&
      typeof (item as FieldOption).label === "string"
    ) {
      out.push({
        code: (item as FieldOption).code,
        label: (item as FieldOption).label,
      });
    }
  }
  return out;
}

function isEmptyRaw(raw: string | null): boolean {
  return raw === null || raw.trim() === "" || raw === "%";
}

function normalizeEnumEmpty(raw: string | null, dataType: FieldDataType): boolean {
  if (dataType !== FieldDataType.ENUM) {
    return isEmptyRaw(raw);
  }
  return raw === null || raw.trim() === "" || raw === "%";
}

function validateFieldValue(
  field: CompanyCustomerField,
  raw: string | null,
  opts: { allowEmpty: boolean },
): string | null {
  if (normalizeEnumEmpty(raw, field.dataType) || isEmptyRaw(raw)) {
    if (opts.allowEmpty) {
      return null;
    }
    throw new ApiError(ApiErrors40.customerFieldRequired);
  }

  const trimmed = raw!.trim();

  switch (field.dataType) {
    case FieldDataType.TEXT:
      return trimmed;
    case FieldDataType.NUMBER: {
      const n = Number(trimmed);
      if (!Number.isFinite(n)) {
        throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
      return trimmed;
    }
    case FieldDataType.DATE:
      if (!ISO_DATE_RE.test(trimmed)) {
        throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
      return trimmed;
    case FieldDataType.DATETIME:
      if (Number.isNaN(Date.parse(trimmed))) {
        throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
      return trimmed;
    case FieldDataType.BOOLEAN:
      if (trimmed !== "true" && trimmed !== "false") {
        throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
      return trimmed;
    case FieldDataType.ENUM: {
      const codes = new Set(parseFieldOptions(field.options).map((o) => o.code));
      if (!codes.has(trimmed)) {
        throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
      return trimmed;
    }
    default:
      throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
  }
}

function validateConsentValue(raw: string | null): ConsentStatus | null {
  if (isEmptyRaw(raw)) {
    return null;
  }
  const trimmed = raw!.trim();
  if (trimmed === ConsentStatus.OPT_IN || trimmed === ConsentStatus.OPT_OUT) {
    return trimmed;
  }
  throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
}

function resolveCoreColumn(field: CompanyCustomerField): string | null {
  if (field.storageKind !== FieldStorageKind.CORE) {
    return null;
  }
  return field.coreColumn ?? field.fieldKey;
}

export function parseCustomerWriteBody(body: unknown): CustomerFieldWriteInput | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }
  const out: CustomerFieldWriteInput = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === "id") {
      continue;
    }
    if (value === null) {
      out[key] = null;
      continue;
    }
    if (typeof value !== "string") {
      return null;
    }
    out[key] = value;
  }
  return out;
}

export function buildCustomerWritePlan(
  body: CustomerFieldWriteInput,
  fieldDefs: CompanyCustomerField[],
  options: {
    mode: "create" | "patch";
    existingAttributeKeys?: Set<string>;
  },
): CustomerWritePlan {
  const fieldByKey = new Map(fieldDefs.map((f) => [f.fieldKey, f]));
  const plan: CustomerWritePlan = {
    core: {},
    attributes: [],
    attributeKeysToDelete: [],
    consents: [],
  };

  for (const key of Object.keys(body)) {
    if (isCustomerListFixedFieldKey(key)) {
      throw new ApiError(ApiErrors40.customerBodyFieldNotAllowed);
    }
    if (!fieldByKey.has(key)) {
      throw new ApiError(ApiErrors40.unknownCustomerField);
    }
  }

  for (const [fieldKey, raw] of Object.entries(body)) {
    const field = fieldByKey.get(fieldKey)!;

    if (field.storageKind === FieldStorageKind.CONSENT) {
      const status = validateConsentValue(raw);
      if (status === null) {
        continue;
      }
      const channel = field.consentChannel;
      if (!channel) {
        throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
      plan.consents.push({ channel, status });
      continue;
    }

    const column = resolveCoreColumn(field);
    const coreAllowsEmpty =
      field.storageKind === FieldStorageKind.CORE &&
      (column === "email" || column === "phone");
    const canonical = validateFieldValue(field, raw, {
      allowEmpty:
        field.storageKind === FieldStorageKind.ATTRIBUTE || coreAllowsEmpty,
    });

    if (field.storageKind === FieldStorageKind.ATTRIBUTE) {
      if (canonical === null) {
        plan.attributeKeysToDelete.push(fieldKey);
      } else {
        plan.attributes.push({ key: fieldKey, value: canonical });
      }
      continue;
    }

    if (field.storageKind === FieldStorageKind.CORE) {
      if (canonical === null && !coreAllowsEmpty) {
        throw new ApiError(ApiErrors40.customerFieldRequired);
      }
      switch (column) {
        case "name":
          plan.core.name = canonical as string;
          break;
        case "email":
          if (canonical !== null && !EMAIL_RE.test(canonical)) {
            throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
          }
          plan.core.email = canonical;
          break;
        case "phone":
          plan.core.phone = canonical;
          break;
        case "externalId":
          plan.core.externalId = canonical as string;
          break;
        default:
          throw new ApiError(ApiErrors40.invalidCustomerFieldValue);
      }
    }
  }

  if (options.mode === "patch" && options.existingAttributeKeys) {
    const bodyKeys = new Set(Object.keys(body));
    for (const key of options.existingAttributeKeys) {
      if (!bodyKeys.has(key) && fieldByKey.get(key)?.storageKind === FieldStorageKind.ATTRIBUTE) {
        plan.attributeKeysToDelete.push(key);
      }
    }
  }

  plan.attributeKeysToDelete = [...new Set(plan.attributeKeysToDelete)];

  return plan;
}

export function readIdentifierRaw(
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
  body: CustomerFieldWriteInput,
  core: CustomerCoreWrite,
  attributes: CustomerAttributeWrite[],
): string | null {
  const field = fieldDefs.find((f) => f.fieldKey === identifierFieldKey);
  if (!field) {
    return null;
  }
  if (Object.hasOwn(body, identifierFieldKey)) {
    const raw = body[identifierFieldKey];
    if (field.storageKind === FieldStorageKind.CONSENT) {
      return null;
    }
    if (field.storageKind === FieldStorageKind.ATTRIBUTE) {
      const attr = attributes.find((a) => a.key === identifierFieldKey);
      return attr?.value ?? null;
    }
    if (field.storageKind === FieldStorageKind.CORE) {
      const column = resolveCoreColumn(field);
      switch (column) {
        case "name":
          return core.name ?? null;
        case "email":
          return core.email ?? null;
        case "phone":
          return core.phone ?? null;
        case "externalId":
          return core.externalId ?? null;
        default:
          return null;
      }
    }
  }
  return null;
}

export function assertCreateRequiredFields(
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
  body: CustomerFieldWriteInput,
  plan: CustomerWritePlan,
) {
  if (!plan.core.name || plan.core.name.trim() === "") {
    const nameField = fieldDefs.find(
      (f) => f.storageKind === FieldStorageKind.CORE && resolveCoreColumn(f) === "name",
    );
    if (!nameField || !Object.hasOwn(body, nameField.fieldKey)) {
      throw new ApiError(ApiErrors40.customerFieldRequired);
    }
    throw new ApiError(ApiErrors40.customerFieldRequired);
  }

  const identifier = readIdentifierRaw(
    identifierFieldKey,
    fieldDefs,
    body,
    plan.core,
    plan.attributes,
  );
  if (!identifier || identifier.trim() === "") {
    throw new ApiError(ApiErrors40.customerFieldRequired);
  }
}

export function resolveExternalIdForWrite(
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
  plan: CustomerWritePlan,
  body: CustomerFieldWriteInput,
): string {
  const identifier = readIdentifierRaw(
    identifierFieldKey,
    fieldDefs,
    body,
    plan.core,
    plan.attributes,
  );
  if (!identifier || identifier.trim() === "") {
    throw new ApiError(ApiErrors40.customerFieldRequired);
  }
  return identifier.trim();
}