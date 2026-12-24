import {
  FieldStorageKind,
  type CompanyCustomerField,
  type CustomerStatus,
  Prisma,
} from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

export type CustomerEnumFilter = {
  fieldKey: string;
  codes: string[];
};

export type CustomerListSortSpec = {
  field: CompanyCustomerField;
  order: "asc" | "desc";
};

export type CustomerListFilters = {
  companyId: string;
  status?: CustomerStatus;
  search?: string;
  /** `name`이 목록 선택 컬럼에 있을 때만 검색에 포함 */
  searchIncludeName?: boolean;
  enumFilters?: CustomerEnumFilter[];
  sort?: CustomerListSortSpec;
};

const CORE_SORT_COLUMNS = new Set([
  "name",
  "email",
  "phone",
  "externalId",
  "status",
  "createdAt",
  "updatedAt",
]);

function buildWhere(filters: CustomerListFilters): Prisma.CustomerWhereInput {
  const { companyId, status, search, searchIncludeName, enumFilters } =
    filters;
  const trimmed = search?.trim();

  const attributeFilters =
    enumFilters?.map((f) => ({
      attributes: {
        some: {
          key: f.fieldKey,
          value: { in: f.codes },
        },
      },
    })) ?? [];

  const base: Prisma.CustomerWhereInput = {
    companyId,
    ...(status ? { status } : {}),
    ...(trimmed
      ? {
          OR: [
            { externalId: { contains: trimmed, mode: "insensitive" } },
            ...(searchIncludeName
              ? [
                  {
                    name: {
                      contains: trimmed,
                      mode: "insensitive" as const,
                    },
                  },
                ]
              : []),
          ],
        }
      : {}),
  };

  if (attributeFilters.length === 0) {
    return base;
  }

  return { AND: [base, ...attributeFilters] };
}

function resolveCoreOrderBy(
  sort: CustomerListSortSpec,
): Prisma.CustomerOrderByWithRelationInput | null {
  if (sort.field.storageKind !== FieldStorageKind.CORE) {
    return null;
  }
  const column = sort.field.coreColumn ?? sort.field.fieldKey;
  if (!CORE_SORT_COLUMNS.has(column)) {
    return null;
  }
  return { [column]: sort.order };
}

export async function findCompanyCustomerField(
  companyId: string,
  fieldKey: string,
) {
  return prisma.companyCustomerField.findUnique({
    where: { companyId_fieldKey: { companyId, fieldKey } },
  });
}

export async function companyExists(companyId: string) {
  const row = await prisma.company.findUnique({
    where: { id: companyId },
    select: { id: true },
  });
  return row !== null;
}

export async function findCustomerByIdForCompany(
  companyId: string,
  customerId: string,
) {
  return prisma.customer.findFirst({
    where: {
      id: customerId,
      companyId,
      deletedAt: null,
    },
    include: {
      attributes: true,
      consents: true,
    },
  });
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
  const where = buildWhere(filters);
  const include = { attributes: true } as const;

  if (!filters.sort) {
    return prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include,
    });
  }

  const coreOrder = resolveCoreOrderBy(filters.sort);
  if (coreOrder) {
    return prisma.customer.findMany({
      where,
      orderBy: coreOrder,
      skip,
      take,
      include,
    });
  }

  if (filters.sort.field.storageKind !== FieldStorageKind.ATTRIBUTE) {
    return prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include,
    });
  }

  const idRows = await prisma.customer.findMany({
    where,
    select: { id: true },
  });
  const allIds = idRows.map((r) => r.id);
  if (allIds.length === 0) {
    return [];
  }

  const dir = filters.sort.order === "asc" ? "ASC" : "DESC";
  const sortKey = filters.sort.field.fieldKey;

  const pageIds = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT c.id
    FROM "Customer" c
    LEFT JOIN "CustomerAttribute" sa
      ON sa."customerId" = c.id AND sa.key = ${sortKey}
    WHERE c.id IN (${Prisma.join(allIds)})
    ORDER BY sa.value ${Prisma.raw(dir)} NULLS LAST, c.id ASC
    OFFSET ${skip} LIMIT ${take}
  `;

  const orderedIds = pageIds.map((r) => r.id);
  if (orderedIds.length === 0) {
    return [];
  }

  const customers = await prisma.customer.findMany({
    where: { id: { in: orderedIds } },
    include,
  });
  const byId = new Map(customers.map((c) => [c.id, c]));
  return orderedIds
    .map((id) => byId.get(id))
    .filter((c): c is NonNullable<typeof c> => c !== undefined);
}