import {
  CustomerStatus,
  FieldDataType,
  FieldStorageKind,
  type CompanyCustomerField,
  type Customer,
  type CustomerAttribute,
} from "../generated/prisma/client.js";
import { ApiError, ApiErrors44 } from "../lib/api-error-codes.js";
import {
  companyExists,
  countCustomers,
  findCustomers,
  findListColumnDefinitions,
  type CustomerListFilters,
} from "../repositories/customer.repository.js";

type FieldOption = { code: string; label: string };

const EMPTY_CELL = "";

/** DataGrid `dataField`와 1:1 — 컬럼 `fieldKey`별 표시 문자열 */
export type CustomerListRow = {
  id: string;
} & Record<string, string>;

export type CustomerListResult = {
  columns: Array<{
    fieldKey: string;
    label: string;
    dataType: FieldDataType;
  }>;
  rows: CustomerListRow[];
  meta: { pageIndex: number; pageSize: number; total: number };
};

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
  customer: Customer & { attributes: CustomerAttribute[] },
  fields: CompanyCustomerField[],
): CustomerListRow {
  const attrByKey = new Map(customer.attributes.map((a) => [a.key, a.value]));
  const row: CustomerListRow = { id: customer.id };

  for (const field of fields) {
    let raw: string | null = null;

    if (field.storageKind === FieldStorageKind.CORE) {
      raw = readCoreValue(customer, field.coreColumn);
    } else if (field.storageKind === FieldStorageKind.ATTRIBUTE) {
      raw = attrByKey.get(field.fieldKey) ?? null;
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

export type ListCustomersInput = {
  companyId: string;
  pageIndex: number;
  pageSize: number;
  search?: string;
  status?: CustomerStatus;
};

export async function listCompanyCustomers(
  input: ListCustomersInput,
): Promise<CustomerListResult> {
  const { companyId, pageIndex, pageSize, search, status } = input;

  if (!(await companyExists(companyId))) {
    throw new ApiError(ApiErrors44.companyNotFound);
  }

  const filters: CustomerListFilters = {
    companyId,
    ...(search !== undefined ? { search } : {}),
    ...(status !== undefined ? { status } : {}),
  };

  const [{ fields }, total] = await Promise.all([
    findListColumnDefinitions(companyId),
    countCustomers(filters),
  ]);

  const skip = (pageIndex - 1) * pageSize;
  const customers = await findCustomers(filters, skip, pageSize);

  const columns = [
    ...fields.map((f) => ({
      fieldKey: f.fieldKey,
      label: f.label,
      dataType: f.dataType,
    })),
  ];

  const rows = customers.map((customer) => buildRow(customer, fields));

  return {
    columns,
    rows,
    meta: { pageIndex, pageSize, total },
  };
}

export function parseCustomerListQuery(query: Record<string, unknown>) {
  const pageIndex = Math.max(1, parseInt(String(query.pageIndex ?? "1")) || 1);
  const pageSize = Math.min(
    100,
    Math.max(1, parseInt(String(query.pageSize ?? "20")) || 20),
  );

  const search =
    typeof query.search === "string" && query.search.trim() !== ""
      ? query.search.trim()
      : undefined;

  let status: CustomerStatus | undefined = CustomerStatus.ACTIVE;
  if (typeof query.status === "string" && query.status.trim() !== "") {
    const s = query.status.trim().toUpperCase();
    if (s === "ALL") {
      status = undefined;
    } else if (Object.values(CustomerStatus).includes(s as CustomerStatus)) {
      status = s as CustomerStatus;
    }
  }

  return { pageIndex, pageSize, search, status };
}