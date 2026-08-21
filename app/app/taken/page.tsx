import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { taskStatusLabels } from "@/lib/domain";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string }>;
}) {
  const membership = await requireMembership();
  const { tab, status } = await searchParams;
  const myTasksOnly = tab !== "all";
  const tasks = await prisma.task.findMany({
    where: {
      organizationId: membership.organizationId,
      ...(myTasksOnly ? { assignedToId: membership.userId } : {}),
      ...(status ? { status: status as never } : {}),
    },
    include: {
      vehicle: true,
      vehicleStage: { include: { workflowStage: true } },
    },
    orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Taken</h1>
      <div className="flex gap-2 text-sm">
        <a href="/app/taken?tab=my" className="rounded border border-slate-300 px-3 py-1">
          Mijn taken
        </a>
        <a href="/app/taken?tab=all" className="rounded border border-slate-300 px-3 py-1">
          Alle taken
        </a>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{myTasksOnly ? "Mijn taken" : "Alle taken"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tasks.map((task) => (
            <div key={task.id} className="rounded border border-slate-200 p-3">
              <p className="font-medium">
                {task.vehicle.make} {task.vehicle.model} — {task.title}
              </p>
              <p className="text-sm text-slate-600">
                {task.vehicleStage?.workflowStage.name ?? "Algemeen"} · {taskStatusLabels[task.status]}
              </p>
            </div>
          ))}
          {tasks.length === 0 ? <p className="text-slate-600">Geen taken gevonden.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
