import { notFound } from "next/navigation";
import { archiveVehicleAction, blockTaskAction, completeStageAction, completeTaskAction, createTaskAction, addVehicleNoteAction, startTaskAction } from "@/app/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatKm, formatRelativeDuration } from "@/lib/format";
import { priorityLabels, taskStatusLabels, vehicleStatusLabels } from "@/lib/domain";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { calculateDelay, formatDelayDutch } from "@/lib/delay";

export default async function VehicleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const membership = await requireMembership();
  const { id } = await params;
  const vehicle = await prisma.vehicle.findFirst({
    where: { id, organizationId: membership.organizationId },
    include: {
      stages: {
        include: { workflowStage: true },
        orderBy: { workflowStage: { position: "asc" } },
      },
      tasks: {
        include: {
          assignedTo: true,
          vehicleStage: { include: { workflowStage: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      notes: {
        include: { author: true },
        orderBy: { createdAt: "desc" },
      },
      activityLogs: {
        include: { actor: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
      intakeIssues: true,
    },
  });

  if (!vehicle) notFound();
  const incompleteTasks = vehicle.tasks.filter((task) => !["COMPLETED", "CANCELED"].includes(task.status)).length;
  const delay = calculateDelay({ targetDate: vehicle.targetReadyDate });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">
            {vehicle.make} {vehicle.model} {vehicle.variant ?? ""}
          </h1>
          <p className="text-slate-600">
            {vehicle.licensePlate ?? "Geen kenteken"} · {vehicle.year ?? "—"} · {formatKm(vehicle.mileage)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <Badge variant="blue">{vehicleStatusLabels[vehicle.status]}</Badge>
            <span>Binnen sinds {formatDate(vehicle.arrivalDate)}</span>
            {delay ? <span className="text-amber-700">{formatDelayDutch(delay)} vertraagd</span> : null}
          </div>
        </div>
        <form action={archiveVehicleAction}>
          <input type="hidden" name="vehicleId" value={vehicle.id} />
          <Button variant="secondary">Archiveren</Button>
        </form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Voortgang</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4 lg:grid-cols-8">
            {vehicle.stages.map((stage) => (
              <div key={stage.id} className="rounded border border-slate-200 p-3 text-sm">
                <p className="font-medium">{stage.workflowStage.name}</p>
                <p className="mt-1">
                  {stage.status === "COMPLETED"
                    ? "✓ Afgerond"
                    : stage.status === "IN_PROGRESS"
                      ? "● Bezig"
                      : stage.status === "BLOCKED"
                        ? "⛔ Geblokkeerd"
                        : "○ Open"}
                </p>
                {stage.status !== "COMPLETED" ? (
                  <form action={completeStageAction} className="mt-2">
                    <input type="hidden" name="vehicleStageId" value={stage.id} />
                    <Button size="sm" variant="secondary">
                      Fase afronden
                    </Button>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Taken</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {vehicle.tasks.map((task) => (
              <div key={task.id} className="rounded border border-slate-200 p-3">
                <p className="font-medium">{task.title}</p>
                <p className="text-sm text-slate-600">
                  {task.vehicleStage?.workflowStage.name ?? "Algemeen"} · {taskStatusLabels[task.status]} ·{" "}
                  {priorityLabels[task.priority]}
                </p>
                {task.blockedReason ? <p className="text-sm text-red-700">Reden: {task.blockedReason}</p> : null}
                <div className="mt-2 flex flex-wrap gap-2">
                  <form action={startTaskAction}>
                    <input type="hidden" name="taskId" value={task.id} />
                    <Button size="sm" variant="secondary">
                      Start
                    </Button>
                  </form>
                  <form action={completeTaskAction}>
                    <input type="hidden" name="taskId" value={task.id} />
                    <Button size="sm">Afronden</Button>
                  </form>
                  <form action={blockTaskAction} className="flex gap-2">
                    <input type="hidden" name="taskId" value={task.id} />
                    <input
                      name="blockedReason"
                      defaultValue="Wachten op onderdeel"
                      className="h-8 rounded border border-slate-300 px-2 text-xs"
                    />
                    <Button size="sm" variant="destructive">
                      Blokkeren
                    </Button>
                  </form>
                </div>
              </div>
            ))}
            <form action={createTaskAction} className="space-y-2 rounded border border-dashed border-slate-300 p-3">
              <input type="hidden" name="vehicleId" value={vehicle.id} />
              <p className="font-medium text-sm">Taak toevoegen</p>
              <Input name="title" placeholder="Bijv. Interieur reinigen" />
              <Textarea name="description" rows={2} placeholder="Omschrijving" />
              <Button size="sm" type="submit">
                Taak aanmaken
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overzicht</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-medium">Openstaande taken: {incompleteTasks}</p>
              <p className="text-slate-600">Binnen sinds: {formatRelativeDuration(vehicle.arrivalDate)}</p>
            </div>
            <div>
              <p className="font-medium">Aandachtspunten</p>
              <ul className="mt-2 list-disc pl-5 text-slate-600">
                {vehicle.intakeIssues.length === 0 ? <li>Geen aandachtspunten toegevoegd.</li> : null}
                {vehicle.intakeIssues.map((issue) => (
                  <li key={issue.id}>
                    {issue.description} ({priorityLabels[issue.severity]})
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-medium">Notities</p>
              <form action={addVehicleNoteAction} className="mt-2 space-y-2">
                <input type="hidden" name="vehicleId" value={vehicle.id} />
                <Textarea name="content" rows={3} placeholder="Bijv. Onderdeel besteld bij leverancier." />
                <Button size="sm" type="submit">
                  Notitie toevoegen
                </Button>
              </form>
              <ul className="mt-3 space-y-2">
                {vehicle.notes.map((note) => (
                  <li key={note.id} className="rounded border border-slate-200 p-2">
                    <p>{note.content}</p>
                    <p className="text-xs text-slate-500">
                      {note.author.firstName} · {formatDate(note.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-medium">Activiteit</p>
              <ul className="mt-2 space-y-1 text-slate-600">
                {vehicle.activityLogs.map((log) => (
                  <li key={log.id}>
                    {log.message} · {formatDate(log.createdAt)}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
