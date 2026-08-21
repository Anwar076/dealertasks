import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatRelativeDuration } from "@/lib/format";
import { calculateDelay, formatDelayDutch } from "@/lib/delay";

export default async function DashboardPage() {
  const membership = await requireMembership();
  const orgId = membership.organizationId;

  const [activeVehicles, readyToday, delayedVehicles, durations, tasksToday, stages, pipelineCounts] =
    await Promise.all([
      prisma.vehicle.count({
        where: { organizationId: orgId, status: { in: ["INTAKE", "IN_PREPARATION", "BLOCKED"] } },
      }),
      prisma.vehicle.count({
        where: {
          organizationId: orgId,
          status: "READY",
          readyAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      prisma.vehicle.findMany({
        where: { organizationId: orgId, status: { in: ["INTAKE", "IN_PREPARATION", "BLOCKED"] } },
        include: {
          stages: {
            include: { workflowStage: true },
          },
        },
        take: 5,
      }),
      prisma.vehicle.findMany({
        where: { organizationId: orgId, status: "READY", readyAt: { not: null } },
        select: { arrivalDate: true, readyAt: true },
      }),
      prisma.task.findMany({
        where: {
          organizationId: orgId,
          dueAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
        include: {
          vehicle: true,
          assignedTo: true,
          vehicleStage: { include: { workflowStage: true } },
        },
        orderBy: { dueAt: "asc" },
      }),
      prisma.workflowStage.findMany({
        where: { organizationId: orgId, isActive: true },
        orderBy: { position: "asc" },
      }),
      prisma.vehicleStage.groupBy({
        by: ["workflowStageId"],
        where: { vehicle: { organizationId: orgId }, status: { in: ["IN_PROGRESS", "NOT_STARTED"] } },
        _count: true,
      }),
    ]);

  const avgHours =
    durations.length > 0
      ? Math.round(
          durations.reduce((sum, d) => sum + ((d.readyAt?.getTime() ?? 0) - d.arrivalDate.getTime()), 0) /
            durations.length /
            1000 /
            60 /
            60,
        )
      : null;

  const delayed = delayedVehicles
    .map((vehicle) => {
      const currentStage = vehicle.stages
        .filter((s) => s.status !== "COMPLETED")
        .sort((a, b) => a.workflowStage.position - b.workflowStage.position)[0];
      const delay = calculateDelay({
        targetDate: vehicle.targetReadyDate ?? currentStage?.dueAt ?? null,
      });
      return { vehicle, currentStage, delay };
    })
    .filter((item) => item.delay);

  if (activeVehicles === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Voeg je eerste voertuig toe</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-slate-600">
            DealerTasks laat zien wat er nog moet gebeuren voordat een auto verkoopklaar is.
          </p>
          <Link href="/app/voertuigen/nieuw">
            <Button>+ Eerste voertuig toevoegen</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Goedemorgen, {membership.user.firstName}</h1>
          <p className="text-slate-600">Dit gebeurt er vandaag in je voorraadvoorbereiding.</p>
        </div>
        <Link href="/app/voertuigen/nieuw">
          <Button>+ Voertuig toevoegen</Button>
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>In voorbereiding</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{activeVehicles}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Vandaag verkoopklaar</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{readyToday}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Lopen vertraging op</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{delayed.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Gem. doorlooptijd</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{avgHours ? `${avgHours} uur` : "—"}</CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Aandacht nodig</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {delayed.length === 0 ? (
            <p className="text-slate-600">Geen voertuigen met vertraging.</p>
          ) : (
            delayed.map(({ vehicle, currentStage, delay }) => (
              <div key={vehicle.id} className="flex items-center justify-between rounded border border-slate-200 p-3">
                <div>
                  <p className="font-medium">{vehicle.make} {vehicle.model}</p>
                  <p className="text-sm text-slate-600">
                    {currentStage?.workflowStage.name ?? "Algemeen"} loopt {formatDelayDutch(delay)} achter
                  </p>
                </div>
                <Link href={`/app/voertuigen/${vehicle.id}`}>
                  <Button variant="secondary">Bekijken</Button>
                </Link>
              </div>
            ))
          )}
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Vandaag</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {tasksToday.length === 0 ? (
              <p className="text-slate-600">Geen taken met deadline vandaag.</p>
            ) : (
              tasksToday.map((task) => (
                <div key={task.id} className="rounded border border-slate-200 p-3">
                  <p className="font-medium">{task.vehicle.make} {task.vehicle.model} — {task.title}</p>
                  <p className="text-sm text-slate-600">
                    {task.vehicleStage?.workflowStage.name ?? "Algemeen"} · {task.assignedTo?.firstName ?? "Onbekend"}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pipeline overzicht</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stages.map((stage) => {
              const count = pipelineCounts.find((x) => x.workflowStageId === stage.id)?._count ?? 0;
              return (
                <div key={stage.id} className="flex items-center justify-between text-sm">
                  <span>{stage.name}</span>
                  <span className="font-semibold">{count}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
      <p className="text-sm text-slate-500">
        Proefperiode · nog {Math.max(0, Math.ceil((membership.organization.trialEndsAt.getTime() - Date.now()) / 86400000))} dagen
      </p>
    </div>
  );
}
