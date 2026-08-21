import { TaskStatus } from "@prisma/client";

export function areStagesOrdered(positions: number[]) {
  for (let i = 1; i < positions.length; i += 1) {
    if (positions[i] <= positions[i - 1]) return false;
  }
  return true;
}

export function applyTaskStatus(status: TaskStatus) {
  if (status === "COMPLETED") {
    return { status, completedAt: new Date() };
  }
  return { status, completedAt: null };
}

export function shouldMarkVehicleReady(stageStatuses: Array<"COMPLETED" | "SKIPPED" | "IN_PROGRESS" | "NOT_STARTED" | "BLOCKED">) {
  return stageStatuses.every((status) => status === "COMPLETED" || status === "SKIPPED");
}
