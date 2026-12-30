import { prisma } from "../lib/prisma.js";

export async function findUserWithMembershipsByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
    include: {
      companies: {
        include: {
          company: true,
          permissions: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function findCompanyUserProfileById(companyUserId: string) {
  return prisma.companyUser.findUnique({
    where: { id: companyUserId },
    include: {
      user: true,
      company: true,
      permissions: true,
    },
  });
}

export async function findUserPasswordHashById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });
}

export async function updateUserPasswordHash(
  userId: string,
  passwordHash: string,
) {
  return prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}