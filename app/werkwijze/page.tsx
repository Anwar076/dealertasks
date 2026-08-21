import { MarketingPage } from "@/components/marketing-page";

const STAGES = ["Binnenkomst", "Inspectie", "Werkplaats", "Herstel", "Poetsen", "Fotografie", "Advertentie", "Verkoopklaar"];

export default function WerkwijzePage() {
  return (
    <MarketingPage title="Werkwijze" subtitle="Eén workflow voor iedere auto.">
      <div className="flex flex-wrap gap-2">
        {STAGES.map((stage) => (
          <span key={stage} className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
            {stage}
          </span>
        ))}
      </div>
      <p>
        Iedere fase heeft duidelijke taken, verantwoordelijken en deadlines. Zo weet je altijd wat er nog moet gebeuren
        voordat een auto online kan.
      </p>
    </MarketingPage>
  );
}
