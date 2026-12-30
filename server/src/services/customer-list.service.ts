import {
  CustomerStatus,
  FieldDataType,
  FieldStorageKind,
  type CompanyCustomerField,
  type Customer,
  type CustomerAttribute,
  type CustomerConsent,
} from "../generated/prisma/client.js";
import {
  ApiError,
  ApiErrors40,
  ApiErrors44,
} from "../lib/api-error-codes.js";
import { findCompanyPolicy } from "../repositories/company-policy.repository.js";
import {
  companyExists,
  countCustomers,
  findCompanyCustomerField,
  findCustomers,
  findListColumnDefinitions,
  type CustomerEnumFilter,
  type CustomerListFilters,
  type CustomerListSortSpec,
} from "../repositories/customer.repository.js";
import {
  parseFilterRawEntry,
  type ParsedCustomerListQuery,
} from "./customer-list-query.js";

export { parseCustomerListQuery } from "./customer-list-query.js";

type FieldOption = { code: string; label: string };

const EMPTY_CELL = "";

/** DataGrid `dataField`와 1:1 — 컬럼 `fieldKey`별 표시 문자열 */
export type CustomerListRow = {
  id: string;
} & Record<string, string>;

export type CustomerListColumnDto = {
  fieldKey: string;
  label: string;
  dataType: FieldDataType;
  fixed: boolean;
  sortable: boolean;
  filterable: boolean;
};

export type CustomerListResult = {
  columns: CustomerListColumnDto[];
  rows: CustomerListRow[];
  meta: {
    pageIndex: number;
    pageSize: number;
    total: number;
    hasNextPage: boolean;
  };
};

function columnFlags(
  field: CompanyCustomerField,
  fixed: boolean,
): Pick<CustomerListColumnDto, "fixed" | "sortable" | "filterable"> {
  return {
    fixed,
    sortable: true,
    filterable: field.dataType === FieldDataType.ENUM,
  };
}

function mergeListFieldDefinitions(
  identifierField: CompanyCustomerField | null,
  listFields: CompanyCustomerField[],
): CompanyCustomerField[] {
  const out: CompanyCustomerField[] = [];
  const seen = new Set<string>();
  if (identifierField) {
    out.push(identifierField);
    seen.add(identifierField.fieldKey);
  }
  for (const f of listFields) {
    if (seen.has(f.fieldKey)) {
      continue;
    }
    out.push(f);
    seen.add(f.fieldKey);
  }
  return out;
}

function resolveEnumDisplay(raw: string, options: unknown): string {
  if (!Array.isArray(options)) {
    return raw;
  }
  const match = (options as FieldOption[]).find((o) => o.code === raw);
  return match?.label ?? raw;
}

function readCoreValue(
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

function buildRow(
  customer: Customer & {
    attributes: CustomerAttribute[];
    consents: CustomerConsent[];
  },
  fields: CompanyCustomerField[],
): CustomerListRow {
  const attrByKey = new Map(customer.attributes.map((a) => [a.key, a.value]));
  const consentByChannel = new Map(
    customer.consents.map((c) => [c.channel, c.status] as const),
  );
  const row: CustomerListRow = { id: customer.id };

  for (const field of fields) {
    let raw: string | null = null;

    if (field.storageKind === FieldStorageKind.CORE) {
      raw = readCoreValue(customer, field.coreColumn);
    } else if (field.storageKind === FieldStorageKind.ATTRIBUTE) {
      raw = attrByKey.get(field.fieldKey) ?? null;
    } else if (field.storageKind === FieldStorageKind.CONSENT) {
      const channel = field.consentChannel;
      raw = channel ? (consentByChannel.get(channel) ?? null) : null;
    } else {
      row[field.fieldKey] = EMPTY_CELL;
      continue;
    }

    if (raw === null || raw === "") {
      row[field.fieldKey] = EMPTY_CELL;
      continue;
    }

    let display = raw;
    if (field.dataType === FieldDataType.ENUM) {
      display = resolveEnumDisplay(raw, field.options);
    }

    row[field.fieldKey] = display;
  }

  return row;
}

export type ListCustomersInput = ParsedCustomerListQuery & {
  companyId: string;
};

const MAX_FILTER_FIELDS = 10;
const MAX_CODES_PER_FILTER = 30;

function parseEnumOptionCodes(options: unknown): Set<string> {
  if (!Array.isArray(options)) {
    return new Set();
  }
  const codes = new Set<string>();
  for (const item of options) {
    if (
      typeof item === "object" &&
      item !== null &&
      typeof (item as FieldOption).code === "string"
    ) {
      codes.add((item as FieldOption).code);
    }
  }
  return codes;
}

function buildAllowedFieldMap(
  identifierField: CompanyCustomerField | null,
  listFields: CompanyCustomerField[],
): Map<string, CompanyCustomerField> {
  const map = new Map<string, CompanyCustomerField>();
  if (identifierField) {
    map.set(identifierField.fieldKey, identifierField);
  }
  for (const f of listFields) {
    if (!map.has(f.fieldKey)) {
      map.set(f.fieldKey, f);
    }
  }
  return map;
}

function resolveListSortAndFilters(
  query: Pick<
    ParsedCustomerListQuery,
    "sortField" | "sortOrder" | "filterRawEntries"
  >,
  allowedFields: Map<string, CompanyCustomerField>,
): {
  sort?: CustomerListSortSpec;
  enumFilters: CustomerEnumFilter[];
} {
  let sort: CustomerListSortSpec | undefined;
  if (query.sortField !== undefined) {
    const field = allowedFields.get(query.sortField);
    if (!field) {
      throw new ApiError(ApiErrors40.invalidCustomerListSort);
    }
    const order = query.sortOrder ?? "asc";
    if (order !== "asc" && order !== "desc") {
      throw new ApiError(ApiErrors40.invalidCustomerListSort);
    }
    sort = { field, order };
  } else if (query.sortOrder !== undefined) {
    throw new ApiError(ApiErrors40.invalidCustomerListSort);
  }

  if (query.filterRawEntries.length > MAX_FILTER_FIELDS) {
    throw new ApiError(ApiErrors40.invalidCustomerListFilter);
  }

  const seenFilterKeys = new Set<string>();
  const enumFilters: CustomerEnumFilter[] = [];

  for (const raw of query.filterRawEntries) {
    const parsed = parseFilterRawEntry(raw);
    if (!parsed) {
      throw new ApiError(ApiErrors40.invalidCustomerListFilter);
    }
    if (seenFilterKeys.has(parsed.fieldKey)) {
      throw new ApiError(ApiErrors40.duplicateCustomerListFilterField);
    }
    seenFilterKeys.add(parsed.fieldKey);

    const field = allowedFields.get(parsed.fieldKey);
    if (!field || field.dataType !== FieldDataType.ENUM) {
      throw new ApiError(ApiErrors40.invalidCustomerListFilter);
    }
    if (parsed.codes.length > MAX_CODES_PER_FILTER) {
      throw new ApiError(ApiErrors40.invalidCustomerListFilter);
    }

    const allowedCodes = parseEnumOptionCodes(field.options);
    for (const code of parsed.codes) {
      if (!allowedCodes.has(code)) {
        throw new ApiError(ApiErrors40.invalidCustomerListFilter);
      }
    }

    enumFilters.push({ fieldKey: parsed.fieldKey, codes: parsed.codes });
  }

  return {
    ...(sort !== undefined ? { sort } : {}),
    enumFilters,
  };
}

export async function listCompanyCustomers(
  input: ListCustomersInput,
): Promise<CustomerListResult> {
  const {
    companyId,
    pageIndex,
    pageSize,
    search,
    status,
  } = input;

  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const [{ fields: listFields }, policy] = await Promise.all([
    findListColumnDefinitions(companyId),
    findCompanyPolicy(companyId),
  ]);

  const identifierFieldKey = policy?.customerIdentifierField;
  const identifierField =
    identifierFieldKey !== undefined && identifierFieldKey !== ""
      ? await findCompanyCustomerField(companyId, identifierFieldKey)
      : null;

  const searchIncludeName = listFields.some((f) => f.fieldKey === "name");

  const allowedFields = buildAllowedFieldMap(identifierField, listFields);
  const { sort, enumFilters } = resolveListSortAndFilters(
    {
      filterRawEntries: input.filterRawEntries,
      ...(input.sortField !== undefined ? { sortField: input.sortField } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
    allowedFields,
  );

  const filters: CustomerListFilters = {
    companyId,
    ...(search !== undefined ? { search } : {}),
    ...(status !== undefined ? { status } : {}),
    searchIncludeName,
    ...(enumFilters.length > 0 ? { enumFilters } : {}),
    ...(sort !== undefined ? { sort } : {}),
  };

  const total = await countCustomers(filters);

  const rowFields = mergeListFieldDefinitions(identifierField, listFields);

  const skip = (pageIndex - 1) * pageSize;
  const customers = await findCustomers(filters, skip, pageSize);

  const columns: CustomerListColumnDto[] = [];
  if (identifierField) {
    columns.push({
      fieldKey: identifierField.fieldKey,
      label: identifierField.label,
      dataType: identifierField.dataType,
      ...columnFlags(identifierField, true),
    });
  }
  for (const f of listFields) {
    if (identifierField && f.fieldKey === identifierField.fieldKey) {
      continue;
    }
    columns.push({
      fieldKey: f.fieldKey,
      label: f.label,
      dataType: f.dataType,
      ...columnFlags(f, false),
    });
  }

  const rows = customers.map((customer) => buildRow(customer, rowFields));

  const hasNextPage = pageIndex * pageSize < total;

  return {
    columns,
    rows,
    meta: { pageIndex, pageSize, total, hasNextPage },
  };
}