import {
  ConsentStatus,
  FieldStorageKind,
  type CompanyCustomerField,
  type ConsentChannel,
  CustomerStatus,
  Prisma,
} from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import type {
  CustomerAttributeWrite,
  CustomerConsentWrite,
  CustomerCoreWrite,
} from "../services/customer-field-write.js";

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

const CUSTOMER_LIST_ID_TIEBREAKER: Prisma.CustomerOrderByWithRelationInput = {
  id: "asc",
};

/** OFFSET 페이지네이션 안정성 — 동률 시 항상 id 오름차순 */
function orderByWithIdTieBreaker(
  primary: Prisma.CustomerOrderByWithRelationInput,
): Prisma.CustomerOrderByWithRelationInput[] {
  return [primary, CUSTOMER_LIST_ID_TIEBREAKER];
}

function defaultCustomerListOrderBy(): Prisma.CustomerOrderByWithRelationInput[] {
  return orderByWithIdTieBreaker({ createdAt: "desc" });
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

export async function findActiveCustomerIdsForCompany(
  companyId: string,
  customerIds: string[],
) {
  if (customerIds.length === 0) {
    return [];
  }
  const rows = await prisma.customer.findMany({
    where: {
      companyId,
      id: { in: customerIds },
      deletedAt: null,
    },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function softDeleteCustomersForCompany(
  companyId: string,
  customerIds: string[],
) {
  if (customerIds.length === 0) {
    return;
  }
  const now = new Date();
  await prisma.customer.updateMany({
    where: {
      companyId,
      id: { in: customerIds },
      deletedAt: null,
    },
    data: {
      deletedAt: now,
      status: CustomerStatus.DELETED,
    },
  });
}

export async function findCustomerByExternalIdForCompany(
  companyId: string,
  externalId: string,
  excludeCustomerId?: string,
) {
  return prisma.customer.findFirst({
    where: {
      companyId,
      externalId,
      deletedAt: null,
      ...(excludeCustomerId ? { id: { not: excludeCustomerId } } : {}),
    },
    select: { id: true },
  });
}

function resolveIdentifierCoreColumn(field: CompanyCustomerField): string | null {
  if (field.storageKind !== FieldStorageKind.CORE) {
    return null;
  }
  return field.coreColumn ?? field.fieldKey;
}

function normalizeIdentifierLookupValue(
  column: string,
  value: string,
): string {
  const trimmed = value.trim();
  if (column === "email") {
    return trimmed.toLowerCase();
  }
  return trimmed;
}

/** 회사 식별 필드 값 → customerId (가져오기 미리보기용 인메모리 인덱스) */
export async function loadCustomerIdentifierIndex(
  companyId: string,
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
): Promise<Map<string, string>> {
  const field = fieldDefs.find((f) => f.fieldKey === identifierFieldKey);
  const map = new Map<string, string>();
  if (!field) {
    return map;
  }

  if (field.storageKind === FieldStorageKind.ATTRIBUTE) {
    const rows = await prisma.customerAttribute.findMany({
      where: {
        companyId,
        key: identifierFieldKey,
        customer: { deletedAt: null },
      },
      select: { value: true, customerId: true },
    });
    for (const row of rows) {
      const key = normalizeIdentifierLookupValue("text", row.value ?? "");
      if (key !== "") {
        map.set(key, row.customerId);
      }
    }
    return map;
  }

  if (field.storageKind !== FieldStorageKind.CORE) {
    return map;
  }

  const column = resolveIdentifierCoreColumn(field);
  if (!column) {
    return map;
  }

  const customers = await prisma.customer.findMany({
    where: { companyId, deletedAt: null },
    select: {
      id: true,
      externalId: true,
      email: true,
      phone: true,
      name: true,
    },
  });

  for (const customer of customers) {
    let raw: string | null = null;
    switch (column) {
      case "externalId":
        raw = customer.externalId;
        break;
      case "email":
        raw = customer.email;
        break;
      case "phone":
        raw = customer.phone;
        break;
      case "name":
        raw = customer.name;
        break;
      default:
        break;
    }
    if (raw === null || raw.trim() === "") {
      continue;
    }
    map.set(normalizeIdentifierLookupValue(column, raw), customer.id);
  }

  return map;
}

export async function findCustomerByIdentifierValue(
  companyId: string,
  identifierFieldKey: string,
  fieldDefs: CompanyCustomerField[],
  identifierValue: string,
) {
  const index = await loadCustomerIdentifierIndex(
    companyId,
    identifierFieldKey,
    fieldDefs,
  );
  const field = fieldDefs.find((f) => f.fieldKey === identifierFieldKey);
  const column =
    field?.storageKind === FieldStorageKind.CORE
      ? (resolveIdentifierCoreColumn(field) ?? "text")
      : "text";
  const key = normalizeIdentifierLookupValue(column, identifierValue);
  const customerId = index.get(key);
  if (!customerId) {
    return null;
  }
  return { id: customerId };
}

export async function createCustomerWithRelations(input: {
  companyId: string;
  customerId: string;
  externalId: string;
  core: Required<Pick<CustomerCoreWrite, "name">> &
    Pick<CustomerCoreWrite, "email" | "phone">;
  attributes: CustomerAttributeWrite[];
  consents: CustomerConsentWrite[];
}) {
  const { companyId, customerId, externalId, core, attributes, consents } =
    input;
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    await tx.customer.create({
      data: {
        id: customerId,
        companyId,
        externalId,
        name: core.name,
        email: core.email ?? null,
        phone: core.phone ?? null,
      },
    });

    if (attributes.length > 0) {
      await tx.customerAttribute.createMany({
        data: attributes.map((a) => ({
          companyId,
          customerId,
          key: a.key,
          value: a.value,
        })),
      });
    }

    for (const c of consents) {
      await tx.customerConsent.create({
        data: consentCreateData(companyId, customerId, c, now),
      });
    }
  });
}

export async function updateCustomerWithRelations(input: {
  companyId: string;
  customerId: string;
  externalId: string;
  corePatch: CustomerCoreWrite;
  attributes: CustomerAttributeWrite[];
  attributeKeysToDelete: string[];
  consents: CustomerConsentWrite[];
  existingConsents: Array<{
    channel: ConsentChannel;
    status: ConsentStatus;
  }>;
}) {
  const {
    companyId,
    customerId,
    externalId,
    corePatch,
    attributes,
    attributeKeysToDelete,
    consents,
    existingConsents,
  } = input;
  const now = new Date();
  const existingByChannel = new Map(
    existingConsents.map((c) => [c.channel, c.status] as const),
  );

  await prisma.$transaction(async (tx) => {
    const customerData: Prisma.CustomerUpdateInput = {
      externalId,
    };
    if (corePatch.name !== undefined) {
      customerData.name = corePatch.name;
    }
    if (corePatch.email !== undefined) {
      customerData.email = corePatch.email;
    }
    if (corePatch.phone !== undefined) {
      customerData.phone = corePatch.phone;
    }

    await tx.customer.update({
      where: { id: customerId },
      data: customerData,
    });

    if (attributeKeysToDelete.length > 0) {
      await tx.customerAttribute.deleteMany({
        where: {
          customerId,
          companyId,
          key: { in: attributeKeysToDelete },
        },
      });
    }

    for (const attr of attributes) {
      await tx.customerAttribute.upsert({
        where: {
          customerId_key: { customerId, key: attr.key },
        },
        create: {
          companyId,
          customerId,
          key: attr.key,
          value: attr.value,
        },
        update: { value: attr.value },
      });
    }

    for (const c of consents) {
      const prev = existingByChannel.get(c.channel);
      if (prev === c.status) {
        continue;
      }
      await tx.customerConsent.upsert({
        where: {
          customerId_channel: { customerId, channel: c.channel },
        },
        create: consentCreateData(companyId, customerId, c, now),
        update: consentPatchData(c, now),
      });
    }
  });
}

function consentCreateData(
  companyId: string,
  customerId: string,
  c: CustomerConsentWrite,
  now: Date,
) {
  return {
    companyId,
    customerId,
    channel: c.channel,
    status: c.status,
    source: "api",
    agreedAt: c.status === ConsentStatus.OPT_IN ? now : null,
    revokedAt: c.status === ConsentStatus.OPT_OUT ? now : null,
  };
}

function consentPatchData(
  c: CustomerConsentWrite,
  now: Date,
): Prisma.CustomerConsentUpdateInput {
  if (c.status === ConsentStatus.OPT_IN) {
    return {
      status: c.status,
      agreedAt: now,
      revokedAt: null,
      source: "api",
    };
  }
  return {
    status: c.status,
    revokedAt: now,
    source: "api",
  };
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
  const include = { attributes: true, consents: true } as const;

  if (!filters.sort) {
    return prisma.customer.findMany({
      where,
      orderBy: defaultCustomerListOrderBy(),
      skip,
      take,
      include,
    });
  }

  const coreOrder = resolveCoreOrderBy(filters.sort);
  if (coreOrder) {
    return prisma.customer.findMany({
      where,
      orderBy: orderByWithIdTieBreaker(coreOrder),
      skip,
      take,
      include,
    });
  }

  if (filters.sort.field.storageKind !== FieldStorageKind.ATTRIBUTE) {
    return prisma.customer.findMany({
      where,
      orderBy: defaultCustomerListOrderBy(),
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