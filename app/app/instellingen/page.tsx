import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const membership = await requireMembership();
  const [organization, stages] = await Promise.all([
    prisma.organization.findUniqueOrThrow({
      where: { id: membership.organizationId },
    }),
    prisma.workflowStage.findMany({
      where: { organizationId: membership.organizationId },
      orderBy: { position: "asc" },
    }),
  ]);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Instellingen</h1>
      <Card>
        <CardHeader>
          <CardTitle>Bedrijf</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p><strong>Naam:</strong> {organization.name}</p>
          <p><strong>E-mail:</strong> {organization.email ?? "—"}</p>
          <p><strong>Telefoon:</strong> {organization.phone ?? "—"}</p>
          <p><strong>Plan:</strong> {organization.plan}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {stages.map((stage) => (
            <div key={stage.id} className="flex items-center justify-between rounded border border-slate-200 p-3">
              <span>{stage.position}. {stage.name}</span>
              <span className="text-sm text-slate-600">{stage.isActive ? "Actief" : "Inactief"}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
