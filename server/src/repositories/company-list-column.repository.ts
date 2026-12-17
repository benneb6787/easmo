import { prisma } from "../lib/prisma.js";

export async function findCompanyCustomerFields(companyId: string) {
  return prisma.companyCustomerField.findMany({
    where: { companyId },
    orderBy: [{ label: "asc" }, { fieldKey: "asc" }],
  });
}

export async function findCompanyListColumns(companyId: string) {
  return prisma.companyListColumn.findMany({
    where: { companyId },
    orderBy: { sortOrder: "asc" },
  });
}

export async function replaceCompanyListColumns(
  companyId: string,
  fieldKeys: string[],
) {
  await prisma.$transaction(async (tx) => {
    await tx.companyListColumn.deleteMany({ where: { companyId } });
    if (fieldKeys.length === 0) {
      return;
    }
    await tx.companyListColumn.createMany({
      data: fieldKeys.map((fieldKey, sortOrder) => ({
        companyId,
        fieldKey,
        sortOrder,
      })),
    });
  });
}