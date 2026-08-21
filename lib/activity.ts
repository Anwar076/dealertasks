import { prisma } from "@/lib/prisma";

export async function logActivity(input: {
  organizationId: string;
  vehicleId?: string;
  taskId?: string;
  actorId?: string;
  type: string;
  message: string;
}) {
  await prisma.activityLog.create({
    data: {
      organizationId: input.organizationId,
      vehicleId: input.vehicleId,
      taskId: input.taskId,
      actorId: input.actorId,
      type: input.type,
      message: input.message,
    },
  });
}
