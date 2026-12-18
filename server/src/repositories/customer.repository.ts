import type { CustomerStatus, Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

export type CustomerListFilters = {
  companyId: string;
  status?: CustomerStatus;
  search?: string;
};

function buildWhere(filters: CustomerListFilters): Prisma.CustomerWhereInput {
  const { companyId, status, search } = filters;
  const trimmed = search?.trim();

  return {
    companyId,
    ...(status ? { status } : {}),
    ...(trimmed
      ? {
          OR: [
            { id: { contains: trimmed, mode: "insensitive" } },
            { name: { contains: trimmed, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}

export async function companyExists(companyId: string) {
  const row = await prisma.company.findUnique({
    where: { id: companyId },
    select: { id: true },
  });
  return row !== null;
}

export async function findListColumnDefinitions(companyId: string) {
  const listColumns = await prisma.companyListColumn.findMany({
    where: { companyId },
    orderBy: { sortOrder: "asc" },
  });

  const fieldKeys = listColumns.map((c) => c.fieldKey);
  if (fieldKeys.length === 0) {
    return { listColumns, fields: [] };
  }

  const fields = await prisma.companyCustomerField.findMany({
    where: { companyId, fieldKey: { in: fieldKeys } },
  });

  const fieldByKey = new Map(fields.map((f) => [f.fieldKey, f]));

  return {
    listColumns,
    fields: listColumns
      .map((col) => fieldByKey.get(col.fieldKey))
      .filter((f): f is NonNullable<typeof f> => f !== undefined),
  };
}

export async function countCustomers(filters: CustomerListFilters) {
  return prisma.customer.count({ where: buildWhere(filters) });
}

export async function findCustomers(
  filters: CustomerListFilters,
  skip: number,
  take: number,
) {
  return prisma.customer.findMany({
    where: buildWhere(filters),
    orderBy: { createdAt: "desc" },
    skip,
    take,
    include: {
      attributes: true,
    },
  });
}