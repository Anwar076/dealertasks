import bcrypt from "bcryptjs";
import { PrismaClient, Priority, StageStatus, TaskStatus, VehicleStatus } from "@prisma/client";
import { DEFAULT_WORKFLOW_STAGES } from "../lib/workflow";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Demo12345!", 12);

  const owner = await prisma.user.upsert({
    where: { email: "daan@vandenbergautos.nl" },
    update: {},
    create: {
      firstName: "Daan",
      lastName: "van den Berg",
      email: "daan@vandenbergautos.nl",
      passwordHash,
    },
  });

  const employees = await Promise.all(
    [
      { firstName: "Mohammed", lastName: "El Amrani", email: "mohammed@vandenbergautos.nl" },
      { firstName: "Youssef", lastName: "Bakker", email: "youssef@vandenbergautos.nl" },
      { firstName: "Sophie", lastName: "de Jong", email: "sophie@vandenbergautos.nl" },
    ].map((user) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: { ...user, passwordHash },
      }),
    ),
  );

  const trialStartedAt = new Date();
  const trialEndsAt = new Date(trialStartedAt.getTime() + 14 * 86400000);
  const organization = await prisma.organization.upsert({
    where: { slug: "van-den-berg-autos" },
    update: {},
    create: {
      name: "Van den Berg Auto's",
      slug: "van-den-berg-autos",
      trialStartedAt,
      trialEndsAt,
    },
  });

  const members = [
    { userId: owner.id, role: "OWNER" as const },
    { userId: employees[0].id, role: "EMPLOYEE" as const },
    { userId: employees[1].id, role: "EMPLOYEE" as const },
    { userId: employees[2].id, role: "MANAGER" as const },
  ];

  for (const member of members) {
    await prisma.organizationMember.upsert({
      where: { organizationId_userId: { organizationId: organization.id, userId: member.userId } },
      update: { role: member.role },
      create: { organizationId: organization.id, userId: member.userId, role: member.role },
    });
  }

  const existingStages = await prisma.workflowStage.findMany({ where: { organizationId: organization.id } });
  if (!existingStages.length) {
    await prisma.workflowStage.createMany({
      data: DEFAULT_WORKFLOW_STAGES.map((name, index) => ({
        organizationId: organization.id,
        name,
        position: index + 1,
        isFinalStage: index === DEFAULT_WORKFLOW_STAGES.length - 1,
      })),
    });
  }
  const stages = await prisma.workflowStage.findMany({
    where: { organizationId: organization.id },
    orderBy: { position: "asc" },
  });

  const vehicles = [
    ["BMW", "330e", "M Sport", "P-123-AB", "Poetsen", VehicleStatus.IN_PREPARATION],
    ["Volkswagen", "Golf GTI", null, "R-291-KT", "Werkplaats", VehicleStatus.BLOCKED],
    ["Audi", "A3 Sportback", null, "X-883-PD", "Fotografie", VehicleStatus.IN_PREPARATION],
    ["Mercedes-Benz", "A180", null, "T-390-VN", "Inspectie", VehicleStatus.IN_PREPARATION],
    ["Volvo", "XC40", null, "H-100-JF", "Verkoopklaar", VehicleStatus.READY],
    ["Toyota", "Yaris", null, "N-442-HG", "Inname", VehicleStatus.INTAKE],
    ["Kia", "Niro", null, "L-111-JK", "Advertentie", VehicleStatus.IN_PREPARATION],
    ["Peugeot", "208", null, "K-320-VB", "Herstel", VehicleStatus.IN_PREPARATION],
    ["Tesla", "Model 3", null, "S-918-ZT", "Poetsen", VehicleStatus.IN_PREPARATION],
    ["Ford", "Focus", null, "J-550-PL", "Werkplaats", VehicleStatus.IN_PREPARATION],
  ] as const;

  for (const [make, model, variant, licensePlate, stageName, status] of vehicles) {
    const vehicle = await prisma.vehicle.upsert({
      where: {
        id: `${organization.id}-${licensePlate}`,
      },
      update: {},
      create: {
        id: `${organization.id}-${licensePlate}`,
        organizationId: organization.id,
        make,
        model,
        variant,
        licensePlate,
        arrivalDate: new Date(Date.now() - Math.floor(Math.random() * 4 + 1) * 86400000),
        status,
        mileage: 35000 + Math.floor(Math.random() * 60000),
        year: 2019 + Math.floor(Math.random() * 6),
      },
    });

    const currentIndex = stages.findIndex((stage) => stage.name === stageName);
    for (const [index, stage] of stages.entries()) {
      await prisma.vehicleStage.upsert({
        where: { vehicleId_workflowStageId: { vehicleId: vehicle.id, workflowStageId: stage.id } },
        update: {},
        create: {
          vehicleId: vehicle.id,
          workflowStageId: stage.id,
          status:
            index < currentIndex
              ? StageStatus.COMPLETED
              : index === currentIndex
                ? status === VehicleStatus.BLOCKED
                  ? StageStatus.BLOCKED
                  : StageStatus.IN_PROGRESS
                : StageStatus.NOT_STARTED,
          startedAt: index <= currentIndex ? new Date() : null,
        },
      });
    }

    await prisma.task.create({
      data: {
        organizationId: organization.id,
        vehicleId: vehicle.id,
        title: `${stageName} uitvoeren`,
        status: status === VehicleStatus.BLOCKED ? TaskStatus.BLOCKED : TaskStatus.IN_PROGRESS,
        blockedReason: status === VehicleStatus.BLOCKED ? "Wachten op onderdeel" : null,
        priority: status === VehicleStatus.BLOCKED ? Priority.HIGH : Priority.NORMAL,
        assignedToId: employees[Math.floor(Math.random() * employees.length)].id,
        createdById: owner.id,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
