import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/tenant";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrganizationRole } from "@prisma/client";

export default async function TeamPage() {
  const membership = await requireMembership();
  const members = await prisma.organizationMember.findMany({
    where: { organizationId: membership.organizationId },
    include: {
      user: true,
    },
  });
  const taskCounts = await prisma.task.groupBy({
    by: ["assignedToId"],
    where: {
      organizationId: membership.organizationId,
      status: { in: ["OPEN", "IN_PROGRESS", "BLOCKED"] },
      assignedToId: { not: null },
    },
    _count: true,
  });

  const canManage = [OrganizationRole.OWNER, OrganizationRole.ADMIN].includes(membership.role);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Team</h1>
      <Card>
        <CardHeader>
          <CardTitle>Teamleden</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {members.map((member) => {
            const activeTasks = taskCounts.find((entry) => entry.assignedToId === member.userId)?._count ?? 0;
            return (
              <div key={member.id} className="grid gap-1 rounded border border-slate-200 p-3 md:grid-cols-4">
                <p className="font-medium">
                  {member.user.firstName} {member.user.lastName}
                </p>
                <p>{member.user.email}</p>
                <p>{member.role}</p>
                <p>{activeTasks} actieve taken</p>
              </div>
            );
          })}
        </CardContent>
      </Card>
      {canManage ? (
        <Card>
          <CardHeader>
            <CardTitle>Uitnodigen</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">
              E-mailuitnodigingen zijn voorbereid in architectuur, maar vereisen nog een actieve e-mailprovider.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
