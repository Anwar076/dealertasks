import { MarketingPage } from "@/components/marketing-page";

export default function BeveiligingPage() {
  return (
    <MarketingPage title="Beveiliging" subtitle="Tenant-isolatie en toegangscontrole staan centraal in DealerTasks.">
      <ul className="list-disc space-y-2 pl-5">
        <li>Alle operationele data is organisatie-gebonden.</li>
        <li>Beschermde uploads worden privaat opgeslagen en autorisatie-gecontroleerd geserveerd.</li>
        <li>Wachtwoorden worden gehasht en nooit in platte tekst opgeslagen.</li>
      </ul>
    </MarketingPage>
  );
}
