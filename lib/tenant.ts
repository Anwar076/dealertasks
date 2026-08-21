import { OrganizationRole } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user.id;
}

export async function requireMembership() {
  const userId = await requireUser();
  const membership = await prisma.organizationMember.findFirst({
    where: { userId },
    include: { organization: true, user: true },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    throw new Error("ONBOARDING_REQUIRED");
  }

  return membership;
}

export function ensureRole(role: OrganizationRole, allowed: OrganizationRole[]) {
  if (!allowed.includes(role)) {
    throw new Error("FORBIDDEN");
  }
}
