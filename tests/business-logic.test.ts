import { describe, expect, it } from "vitest";
import { assertTenantAccess } from "../lib/security";
import { areStagesOrdered, applyTaskStatus, shouldMarkVehicleReady } from "../lib/workflow-logic";
import { calculateDelay } from "../lib/delay";
import { PLAN_LIMITS } from "../lib/plan";

describe("tenant isolation", () => {
  it("denies access to another organization", () => {
    expect(() => assertTenantAccess("org-a", "org-b")).toThrow("FORBIDDEN");
  });
});

describe("workflow ordering", () => {
  it("validates ascending stage positions", () => {
    expect(areStagesOrdered([1, 2, 3, 4])).toBe(true);
    expect(areStagesOrdered([1, 3, 2, 4])).toBe(false);
  });
});

describe("task completion", () => {
  it("sets completedAt only for completed tasks", () => {
    expect(applyTaskStatus("COMPLETED").completedAt).toBeInstanceOf(Date);
    expect(applyTaskStatus("IN_PROGRESS").completedAt).toBeNull();
  });
});

describe("vehicle ready logic", () => {
  it("marks ready only when all stages are done", () => {
    expect(shouldMarkVehicleReady(["COMPLETED", "SKIPPED"])).toBe(true);
    expect(shouldMarkVehicleReady(["COMPLETED", "IN_PROGRESS"])).toBe(false);
  });
});

describe("delay boundaries", () => {
  it("returns delay only after due date", () => {
    const now = new Date("2026-08-21T10:00:00Z");
    expect(calculateDelay({ targetDate: new Date("2026-08-21T11:00:00Z"), now })).toBeNull();
    expect(calculateDelay({ targetDate: new Date("2026-08-21T09:00:00Z"), now })).not.toBeNull();
  });
});

describe("plan limits", () => {
  it("uses centralized plan configuration", () => {
    expect(PLAN_LIMITS.STARTER.maxActiveVehicles).toBe(25);
    expect(PLAN_LIMITS.BUSINESS.maxUsers).toBe(10);
    expect(PLAN_LIMITS.PRO.maxActiveVehicles).toBe(300);
  });
});
