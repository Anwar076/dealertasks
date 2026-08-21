"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import slugify from "slugify";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_WORKFLOW_STAGES } from "@/lib/workflow";
import { onboardingSchema, registerSchema } from "@/lib/validation";
import { requireUser } from "@/lib/tenant";

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Registratie mislukt." };
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (existing) {
    return { error: "Er bestaat al een account met dit e-mailadres." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.user.create({
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
    },
  });

  await signIn("credentials", {
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
    redirectTo: "/onboarding",
  });
}

export async function loginAction(formData: FormData) {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/app",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Inloggen mislukt. Controleer je gegevens." };
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/inloggen" });
}

export async function onboardingAction(formData: FormData) {
  const userId = await requireUser();
  const parsed = onboardingSchema.safeParse({
    organizationName: formData.get("organizationName"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Onboarding mislukt." };
  }

  const name = parsed.data.organizationName;
  const slugBase = slugify(name, { lower: true, strict: true, trim: true });
  const slug = `${slugBase}-${Math.random().toString(36).slice(2, 8)}`;
  const trialStartedAt = new Date();
  const trialEndsAt = new Date(trialStartedAt);
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  await prisma.$transaction(async (tx) => {
    const organization = await tx.organization.create({
      data: {
        name,
        slug,
        trialStartedAt,
        trialEndsAt,
      },
    });

    await tx.organizationMember.create({
      data: {
        organizationId: organization.id,
        userId,
        role: "OWNER",
      },
    });

    await tx.workflowStage.createMany({
      data: DEFAULT_WORKFLOW_STAGES.map((stage, index) => ({
        organizationId: organization.id,
        name: stage,
        position: index + 1,
        isFinalStage: index === DEFAULT_WORKFLOW_STAGES.length - 1,
      })),
    });
  });

  redirect("/app");
}
