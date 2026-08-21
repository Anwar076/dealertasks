import Link from "next/link";
import { LayoutDashboard, CarFront, CheckSquare, Users, Settings } from "lucide-react";
import { OrganizationMember } from "@prisma/client";
import { logoutAction } from "@/app/(auth)/actions";

const NAV_ITEMS = [
  { href: "/app", label: "Overzicht", icon: LayoutDashboard },
  { href: "/app/voertuigen", label: "Voertuigen", icon: CarFront },
  { href: "/app/taken", label: "Taken", icon: CheckSquare },
  { href: "/app/team", label: "Team", icon: Users },
  { href: "/app/instellingen", label: "Instellingen", icon: Settings },
];

export function AppShell({
  children,
  membership,
}: {
  children: React.ReactNode;
  membership: OrganizationMember & {
    organization: { name: string };
    user: { firstName: string; lastName: string };
  };
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-r border-slate-200 bg-[#0B1220] text-white p-4 md:p-6">
        <div className="text-xl font-semibold">
          Dealer<span className="text-blue-400">Tasks</span>
        </div>
        <nav className="mt-8 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 border-t border-slate-700 pt-4 text-sm text-slate-300">
          <p className="font-medium text-white">{membership.organization.name}</p>
          <p className="mt-2">
            {membership.user.firstName} {membership.user.lastName}
          </p>
          <p className="text-slate-400">{membership.role.toLowerCase()}</p>
          <form action={logoutAction} className="mt-4">
            <button type="submit" className="text-blue-300 hover:text-blue-200">
              Uitloggen
            </button>
          </form>
        </div>
      </aside>
      <main className="p-4 md:p-8">{children}</main>
    </div>
  );
}
