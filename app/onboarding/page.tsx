import { onboardingAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function OnboardingPage() {
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <form
        action={onboardingAction}
        className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-6 space-y-5"
      >
        <h1 className="text-2xl font-semibold">Welkom bij DealerTasks</h1>
        <div>
          <label className="mb-1 block text-sm">Naam autobedrijf</label>
          <Input name="organizationName" required />
        </div>
        <div>
          <p className="text-sm font-medium">Hoe bereid je auto&apos;s voor?</p>
          <p className="mt-1 text-sm text-slate-600">
            Inname → Inspectie → Werkplaats → Herstel → Poetsen → Fotografie → Advertentie → Verkoopklaar
          </p>
        </div>
        <Button type="submit">Deze workflow gebruiken</Button>
      </form>
    </div>
  );
}
