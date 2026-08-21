import { Priority, TaskStatus, VehicleStatus } from "@prisma/client";

export const vehicleStatusLabels: Record<VehicleStatus, string> = {
  INTAKE: "Inname",
  IN_PREPARATION: "In voorbereiding",
  BLOCKED: "Geblokkeerd",
  READY: "Verkoopklaar",
  ARCHIVED: "Gearchiveerd",
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "Bezig",
  BLOCKED: "Geblokkeerd",
  COMPLETED: "Afgerond",
  CANCELED: "Geannuleerd",
};

export const priorityLabels: Record<Priority, string> = {
  LOW: "Laag",
  NORMAL: "Normaal",
  HIGH: "Hoog",
  URGENT: "Urgent",
};
