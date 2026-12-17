import { prisma } from "../lib/prisma.js";

export async function findCompanyPolicy(companyId: string) {
  return prisma.companyPolicy.findUnique({
    where: { companyId },
    select: { maxListColumns: true },
  });
}

export async function upsertCompanyPolicyMaxListColumns(
  companyId: string,
  maxListColumns: number,
) {
  return prisma.companyPolicy.upsert({
    where: { companyId },
    create: { companyId, maxListColumns },
    update: { maxListColumns },
    select: { maxListColumns: true },
  });
}