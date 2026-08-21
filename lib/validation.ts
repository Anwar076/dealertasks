import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().min(2, "Vul je voornaam in."),
  lastName: z.string().min(2, "Vul je achternaam in."),
  email: z.email("Voer een geldig e-mailadres in."),
  password: z.string().min(8, "Wachtwoord moet minimaal 8 tekens zijn."),
});

export const onboardingSchema = z.object({
  organizationName: z.string().min(2, "Vul de naam van je autobedrijf in."),
});

export const vehicleCreateSchema = z.object({
  licensePlate: z.string().trim().max(16).optional(),
  make: z.string().min(1, "Vul een merk in."),
  model: z.string().min(1, "Vul een model in."),
  variant: z.string().optional(),
  year: z.coerce.number().int().min(1950).max(2100).optional(),
  mileage: z.coerce.number().int().min(0, "Voer een geldige kilometerstand in.").optional(),
  fuelType: z.string().optional(),
  transmission: z.string().optional(),
  color: z.string().optional(),
  stockNumber: z.string().optional(),
  arrivalDate: z.coerce.date(),
  targetReadyDate: z.coerce.date().optional(),
  intakeNotes: z.string().optional(),
  intakeNumberOfKeys: z.coerce.number().int().min(0).max(10).optional(),
  intakeServiceHistory: z.enum(["YES", "NO", "UNKNOWN"]).optional(),
  intakeWarningLights: z.enum(["yes", "no"]).optional(),
  intakeVisibleDamage: z.enum(["yes", "no"]).optional(),
  intakeFuelLevel: z.coerce.number().min(0).max(100).optional(),
});

export const taskCreateSchema = z.object({
  vehicleId: z.string().min(1),
  title: z.string().min(2, "Vul een taaknaam in."),
  description: z.string().optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
  assignedToId: z.string().optional(),
  vehicleStageId: z.string().optional(),
  dueAt: z.coerce.date().optional(),
});
