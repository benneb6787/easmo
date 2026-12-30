import { CustomerStatus } from "../generated/prisma/client.js";

export type ParsedCustomerListQuery = {
  pageIndex: number;
  pageSize: number;
  search?: string;
  status?: CustomerStatus;
  sortField?: string;
  sortOrder?: "asc" | "desc";
  /** `filter` 쿼리 원문 (`fieldKey:code1,code2`) */
  filterRawEntries: string[];
};

function collectFilterRaw(query: Record<string, unknown>): string[] {
  const raw = query.filter;
  if (raw === undefined) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw.map((v) => String(v).trim()).filter((v) => v !== "");
  }
  const single = String(raw).trim();
  return single !== "" ? [single] : [];
}

export function parseCustomerListQuery(
  query: Record<string, unknown>,
): ParsedCustomerListQuery {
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

  const sortFieldRaw =
    typeof query.sortField === "string" ? query.sortField.trim() : "";
  const sortField = sortFieldRaw !== "" ? sortFieldRaw : undefined;

  let sortOrder: "asc" | "desc" | undefined;
  if (typeof query.sortOrder === "string" && query.sortOrder.trim() !== "") {
    const o = query.sortOrder.trim().toLowerCase();
    if (o === "asc" || o === "desc") {
      sortOrder = o;
    }
  }

  if (sortField !== undefined && sortOrder === undefined) {
    sortOrder = "asc";
  }

  return {
    pageIndex,
    pageSize,
    ...(search !== undefined ? { search } : {}),
    ...(status !== undefined ? { status } : {}),
    ...(sortField !== undefined ? { sortField } : {}),
    ...(sortOrder !== undefined ? { sortOrder } : {}),
    filterRawEntries: collectFilterRaw(query),
  };
}

export function parseFilterRawEntry(
  entry: string,
): { fieldKey: string; codes: string[] } | null {
  const colon = entry.indexOf(":");
  if (colon <= 0) {
    return null;
  }
  const fieldKey = entry.slice(0, colon).trim();
  const codesPart = entry.slice(colon + 1).trim();
  if (fieldKey === "" || codesPart === "") {
    return null;
  }
  const codes = codesPart
    .split(",")
    .map((c) => c.trim())
    .filter((c) => c !== "");
  if (codes.length === 0) {
    return null;
  }
  return { fieldKey, codes };
}