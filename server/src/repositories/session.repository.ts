import { prisma } from "../lib/prisma.js";

export type CreateSessionRecord = {
  tokenHash: string;
  userId: string;
  companyId: string;
  companyUserId: string;
  expiresAt: Date;
};

export async function insertSession(record: CreateSessionRecord) {
  return prisma.session.create({ data: record });
}

export async function findSessionByTokenHash(tokenHash: string) {
  return prisma.session.findUnique({
    where: { tokenHash },
  });
}

export async function deleteSessionByTokenHash(tokenHash: string) {
  return prisma.session.deleteMany({ where: { tokenHash } });
}

export async function deleteSessionsByUserId(userId: string) {
  return prisma.session.deleteMany({ where: { userId } });
}

export async function deleteSessionsByCompanyUserId(companyUserId: string) {
  return prisma.session.deleteMany({ where: { companyUserId } });
}

export async function deleteSessionById(id: string) {
  return prisma.session.deleteMany({ where: { id } });
}