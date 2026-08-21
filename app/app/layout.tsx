import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { requireMembership } from "@/lib/tenant";

export default async function ProtectedLayout({ children }: LayoutProps<"/app">) {
  try {
    const membership = await requireMembership();
    return <AppShell membership={membership}>{children}</AppShell>;
  } catch (error) {
    if (error instanceof Error && error.message === "ONBOARDING_REQUIRED") {
      redirect("/onboarding");
    }
    redirect("/inloggen");
  }
}
