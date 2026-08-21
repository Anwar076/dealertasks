import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelativeDuration } from "@/lib/format";
import { vehicleStatusLabels } from "@/lib/domain";

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const membership = await requireMembership();
  const { q, status } = await searchParams;
  const vehicles = await prisma.vehicle.findMany({
    where: {
      organizationId: membership.organizationId,
      ...(status ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { licensePlate: { contains: q, mode: "insensitive" } },
              { make: { contains: q, mode: "insensitive" } },
              { model: { contains: q, mode: "insensitive" } },
              { stockNumber: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      stages: {
        include: { workflowStage: true },
      },
      tasks: {
        where: { status: { in: ["OPEN", "IN_PROGRESS", "BLOCKED"] } },
      },
      assignedManager: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Voertuigen</h1>
          <p className="text-slate-600">Bekijk waar iedere auto zich in het voorbereidingsproces bevindt.</p>
        </div>
        <Link href="/app/voertuigen/nieuw">
          <Button>+ Voertuig toevoegen</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Zoeken en filteren</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
            <input
              name="q"
              defaultValue={q}
              placeholder="Zoek op kenteken, merk, model of voorraadnummer"
              className="h-10 rounded-md border border-slate-300 px-3 text-sm"
            />
            <select name="status" defaultValue={status ?? ""} className="h-10 rounded-md border border-slate-300 px-3 text-sm">
              <option value="">Alle statussen</option>
              <option value="INTAKE">Inname</option>
              <option value="IN_PREPARATION">In voorbereiding</option>
              <option value="BLOCKED">Geblokkeerd</option>
              <option value="READY">Verkoopklaar</option>
              <option value="ARCHIVED">Gearchiveerd</option>
            </select>
            <Button type="submit" variant="secondary">
              Toepassen
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="p-3">Voertuig</th>
                <th className="p-3">Kenteken</th>
                <th className="p-3">Binnen sinds</th>
                <th className="p-3">Huidige fase</th>
                <th className="p-3">Voortgang</th>
                <th className="p-3">Verantwoordelijke</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actie</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((vehicle) => {
                const completed = vehicle.stages.filter((stage) => stage.status === "COMPLETED").length;
                const current = vehicle.stages
                  .filter((stage) => stage.status !== "COMPLETED")
                  .sort((a, b) => a.workflowStage.position - b.workflowStage.position)[0];
                return (
                  <tr key={vehicle.id} className="border-t border-slate-200">
                    <td className="p-3 font-medium">{vehicle.make} {vehicle.model} {vehicle.variant ?? ""}</td>
                    <td className="p-3">{vehicle.licensePlate ?? "—"}</td>
                    <td className="p-3">{formatRelativeDuration(vehicle.arrivalDate)}</td>
                    <td className="p-3">{current?.workflowStage.name ?? "Verkoopklaar"}</td>
                    <td className="p-3">{completed}/{vehicle.stages.length}</td>
                    <td className="p-3">{vehicle.assignedManager?.firstName ?? "—"}</td>
                    <td className="p-3">{vehicleStatusLabels[vehicle.status]}</td>
                    <td className="p-3">
                      <Link href={`/app/voertuigen/${vehicle.id}`} className="text-blue-600">
                        Bekijken
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
