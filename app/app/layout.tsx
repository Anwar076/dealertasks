import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { requireMembership } from "@/lib/tenant";

export default async function ProtectedLayout({ children }: LayoutProps<"/app">) {
  let membership;
  try {
    membership = await requireMembership();
  } catch (error) {
    if (error instanceof Error && error.message === "ONBOARDING_REQUIRED") {
      redirect("/onboarding");
    }
    redirect("/inloggen");
  }
  return <AppShell membership={membership}>{children}</AppShell>;
}
