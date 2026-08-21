import { MarketingPage } from "@/components/marketing-page";
import { PLAN_LIMITS } from "@/lib/plan";

export default function PrijzenPage() {
  return (
    <MarketingPage title="Prijzen" subtitle="14 dagen gratis proefperiode, geen creditcard nodig.">
      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(PLAN_LIMITS).map(([plan, config]) => (
          <div key={plan} className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold">{plan}</h2>
            <p className="mt-1 text-slate-600">{config.priceLabel}</p>
            <ul className="mt-3 list-disc pl-5 text-sm text-slate-700">
              <li>Tot {config.maxActiveVehicles} actieve voertuigen</li>
              <li>Tot {config.maxUsers} gebruikers</li>
            </ul>
          </div>
        ))}
      </div>
    </MarketingPage>
  );
}
