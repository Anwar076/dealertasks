"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { TaskStatus } from "@prisma/client";
import { logActivity } from "@/lib/activity";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { taskCreateSchema, vehicleCreateSchema } from "@/lib/validation";

export async function createVehicleAction(formData: FormData) {
  const membership = await requireMembership();
  const parsed = vehicleCreateSchema.safeParse({
    licensePlate: formData.get("licensePlate") || undefined,
    make: formData.get("make"),
    model: formData.get("model"),
    variant: formData.get("variant") || undefined,
    year: formData.get("year") || undefined,
    mileage: formData.get("mileage") || undefined,
    fuelType: formData.get("fuelType") || undefined,
    transmission: formData.get("transmission") || undefined,
    color: formData.get("color") || undefined,
    stockNumber: formData.get("stockNumber") || undefined,
    arrivalDate: formData.get("arrivalDate"),
    targetReadyDate: formData.get("targetReadyDate") || undefined,
    intakeNotes: formData.get("intakeNotes") || undefined,
    intakeNumberOfKeys: formData.get("intakeNumberOfKeys") || undefined,
    intakeServiceHistory: (formData.get("intakeServiceHistory") as string) || "UNKNOWN",
    intakeWarningLights: formData.get("intakeWarningLights") || undefined,
    intakeVisibleDamage: formData.get("intakeVisibleDamage") || undefined,
    intakeFuelLevel: formData.get("intakeFuelLevel") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Voertuig toevoegen mislukt." };
  }

  const stages = await prisma.workflowStage.findMany({
    where: { organizationId: membership.organizationId, isActive: true },
    orderBy: { position: "asc" },
  });

  if (!stages.length) {
    return { error: "Er is geen workflow geconfigureerd." };
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      organizationId: membership.organizationId,
      licensePlate: parsed.data.licensePlate || null,
      make: parsed.data.make,
      model: parsed.data.model,
      variant: parsed.data.variant || null,
      year: parsed.data.year || null,
      mileage: parsed.data.mileage || null,
      fuelType: parsed.data.fuelType || null,
      transmission: parsed.data.transmission || null,
      color: parsed.data.color || null,
      stockNumber: parsed.data.stockNumber || null,
      arrivalDate: parsed.data.arrivalDate,
      targetReadyDate: parsed.data.targetReadyDate || null,
      intakeNotes: parsed.data.intakeNotes || null,
      intakeNumberOfKeys: parsed.data.intakeNumberOfKeys || null,
      intakeServiceHistory: parsed.data.intakeServiceHistory,
      intakeWarningLights:
        parsed.data.intakeWarningLights === undefined
          ? null
          : parsed.data.intakeWarningLights === "yes",
      intakeVisibleDamage:
        parsed.data.intakeVisibleDamage === undefined
          ? null
          : parsed.data.intakeVisibleDamage === "yes",
      intakeFuelLevel: parsed.data.intakeFuelLevel || null,
      status: "INTAKE",
      stages: {
        create: stages.map((stage, index) => ({
          workflowStageId: stage.id,
          status: index === 0 ? "IN_PROGRESS" : "NOT_STARTED",
          startedAt: index === 0 ? new Date() : null,
          dueAt: stage.defaultDueHours
            ? new Date(Date.now() + stage.defaultDueHours * 60 * 60 * 1000)
            : null,
        })),
      },
    },
  });

  await logActivity({
    organizationId: membership.organizationId,
    actorId: membership.userId,
    vehicleId: vehicle.id,
    type: "VEHICLE_CREATED",
    message: "Voertuig toegevoegd",
  });

  revalidatePath("/app");
  revalidatePath("/app/voertuigen");
  redirect(`/app/voertuigen/${vehicle.id}`);
}

export async function createTaskAction(formData: FormData) {
  const membership = await requireMembership();
  const parsed = taskCreateSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    priority: (formData.get("priority") as string) || "NORMAL",
    assignedToId: (formData.get("assignedToId") as string) || undefined,
    vehicleStageId: (formData.get("vehicleStageId") as string) || undefined,
    dueAt: formData.get("dueAt") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Taak aanmaken mislukt." };
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: { id: parsed.data.vehicleId, organizationId: membership.organizationId },
  });
  if (!vehicle) return { error: "Je hebt geen toegang tot dit voertuig." };

  const task = await prisma.task.create({
    data: {
      organizationId: membership.organizationId,
      vehicleId: parsed.data.vehicleId,
      vehicleStageId: parsed.data.vehicleStageId || null,
      title: parsed.data.title,
      description: parsed.data.description || null,
      priority: parsed.data.priority,
      assignedToId: parsed.data.assignedToId || null,
      createdById: membership.userId,
      dueAt: parsed.data.dueAt || null,
    },
  });

  await logActivity({
    organizationId: membership.organizationId,
    actorId: membership.userId,
    vehicleId: task.vehicleId,
    taskId: task.id,
    type: "TASK_CREATED",
    message: `Taak "${task.title}" aangemaakt`,
  });

  revalidatePath(`/app/voertuigen/${task.vehicleId}`);
  revalidatePath("/app/taken");
}

async function updateTaskStatus(taskId: string, status: TaskStatus, blockedReason?: string) {
  const membership = await requireMembership();
  const task = await prisma.task.findFirst({
    where: { id: taskId, organizationId: membership.organizationId },
  });
  if (!task) return { error: "Taak niet gevonden." };

  await prisma.task.update({
    where: { id: task.id },
    data: {
      status,
      blockedReason: blockedReason ?? null,
      completedAt: status === "COMPLETED" ? new Date() : null,
    },
  });

  await logActivity({
    organizationId: membership.organizationId,
    actorId: membership.userId,
    vehicleId: task.vehicleId,
    taskId: task.id,
    type: `TASK_${status}`,
    message:
      status === "COMPLETED"
        ? `Taak "${task.title}" afgerond`
        : status === "BLOCKED"
          ? `Taak "${task.title}" geblokkeerd`
          : `Taak "${task.title}" gestart`,
  });

  revalidatePath(`/app/voertuigen/${task.vehicleId}`);
  revalidatePath("/app/taken");
}

export async function startTaskAction(formData: FormData) {
  return updateTaskStatus(String(formData.get("taskId")), "IN_PROGRESS");
}

export async function completeTaskAction(formData: FormData) {
  return updateTaskStatus(String(formData.get("taskId")), "COMPLETED");
}

export async function blockTaskAction(formData: FormData) {
  const reason = String(formData.get("blockedReason") || "Anders");
  return updateTaskStatus(String(formData.get("taskId")), "BLOCKED", reason);
}

export async function addVehicleNoteAction(formData: FormData) {
  const membership = await requireMembership();
  const vehicleId = String(formData.get("vehicleId"));
  const content = String(formData.get("content"));
  if (!content.trim()) {
    return { error: "Vul een notitie in." };
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: { id: vehicleId, organizationId: membership.organizationId },
  });
  if (!vehicle) return { error: "Je hebt geen toegang tot dit voertuig." };

  await prisma.vehicleNote.create({
    data: {
      vehicleId,
      taskId: (formData.get("taskId") as string) || null,
      authorId: membership.userId,
      content,
    },
  });

  await logActivity({
    organizationId: membership.organizationId,
    actorId: membership.userId,
    vehicleId,
    type: "NOTE_CREATED",
    message: "Notitie toegevoegd",
  });

  revalidatePath(`/app/voertuigen/${vehicleId}`);
}

export async function completeStageAction(formData: FormData) {
  const membership = await requireMembership();
  const vehicleStageId = String(formData.get("vehicleStageId"));

  const current = await prisma.vehicleStage.findFirst({
    where: {
      id: vehicleStageId,
      vehicle: { organizationId: membership.organizationId },
    },
    include: {
      vehicle: true,
      workflowStage: true,
    },
  });

  if (!current) return { error: "Fase niet gevonden." };

  await prisma.$transaction(async (tx) => {
    await tx.vehicleStage.update({
      where: { id: current.id },
      data: { status: "COMPLETED", completedAt: new Date() },
    });

    const next = await tx.vehicleStage.findFirst({
      where: {
        vehicleId: current.vehicleId,
        workflowStage: { position: { gt: current.workflowStage.position } },
      },
      include: { workflowStage: true },
      orderBy: { workflowStage: { position: "asc" } },
    });

    if (next && next.status === "NOT_STARTED") {
      await tx.vehicleStage.update({
        where: { id: next.id },
        data: { status: "IN_PROGRESS", startedAt: new Date() },
      });
    }

    const remaining = await tx.vehicleStage.count({
      where: {
        vehicleId: current.vehicleId,
        status: { notIn: ["COMPLETED", "SKIPPED"] },
      },
    });

    if (remaining === 0) {
      await tx.vehicle.update({
        where: { id: current.vehicleId },
        data: { status: "READY", readyAt: new Date() },
      });
      await logActivity({
        organizationId: membership.organizationId,
        actorId: membership.userId,
        vehicleId: current.vehicleId,
        type: "VEHICLE_READY",
        message: "Voertuig gemarkeerd als verkoopklaar",
      });
    } else {
      await tx.vehicle.update({
        where: { id: current.vehicleId },
        data: { status: "IN_PREPARATION" },
      });
    }
  });

  revalidatePath(`/app/voertuigen/${current.vehicleId}`);
  revalidatePath("/app");
}

export async function archiveVehicleAction(formData: FormData) {
  const membership = await requireMembership();
  const vehicleId = String(formData.get("vehicleId"));
  const vehicle = await prisma.vehicle.findFirst({
    where: { id: vehicleId, organizationId: membership.organizationId },
  });
  if (!vehicle) return { error: "Voertuig niet gevonden." };

  await prisma.vehicle.update({
    where: { id: vehicleId },
    data: { status: "ARCHIVED", archivedAt: new Date() },
  });

  await logActivity({
    organizationId: membership.organizationId,
    actorId: membership.userId,
    vehicleId,
    type: "VEHICLE_ARCHIVED",
    message: "Voertuig gearchiveerd",
  });

  revalidatePath("/app/voertuigen");
  revalidatePath("/app");
  redirect("/app/voertuigen");
}
