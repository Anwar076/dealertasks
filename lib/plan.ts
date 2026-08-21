import { OrganizationPlan } from "@prisma/client";

export const PLAN_LIMITS: Record<
  OrganizationPlan,
  { maxActiveVehicles: number; maxUsers: number; priceLabel: string }
> = {
  STARTER: { maxActiveVehicles: 25, maxUsers: 3, priceLabel: "€49 / maand" },
  BUSINESS: { maxActiveVehicles: 100, maxUsers: 10, priceLabel: "€99 / maand" },
  PRO: { maxActiveVehicles: 300, maxUsers: 25, priceLabel: "€199 / maand" },
};

export function isActiveVehicleStatus(status: string) {
  return status !== "ARCHIVED";
}
