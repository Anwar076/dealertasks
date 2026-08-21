import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="text-xl font-semibold text-[#0B1220]">
            Dealer<span className="text-blue-600">Tasks</span>
          </div>
          <nav className="hidden md:flex gap-6 text-sm text-slate-700">
            <Link href="/product">Product</Link>
            <Link href="/werkwijze">Werkwijze</Link>
            <Link href="/prijzen">Prijzen</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/inloggen" className="px-3 py-2 text-sm">
              Inloggen
            </Link>
            <Link href="/registreren">
              <Button>Gratis proberen</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <section className="grid gap-10 md:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="text-4xl font-semibold text-[#0B1220] md:text-5xl">Van binnenkomst naar verkoopklaar.</h1>
            <p className="mt-4 text-lg text-slate-700">
              DealerTasks geeft je team een overzicht van alles wat nog moet gebeuren voordat een auto online en
              verkoopklaar is.
            </p>
            <p className="mt-2 text-slate-600">Geen whiteboards, losse WhatsApps of rondvragen meer.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/registreren">
                <Button size="lg">Gratis proberen</Button>
              </Link>
              <Link href="/product">
                <Button variant="secondary" size="lg">
                  Bekijk hoe het werkt
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-500">14 dagen gratis · Geen creditcard nodig</p>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>BMW 330e M Sport</CardTitle>
              <p className="text-sm text-slate-600">Huidige fase: Poetsen · 5 van 8 fases afgerond</p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>✓ Technische controle</p>
              <p>✓ Velg herstellen</p>
              <p>● Interieur reinigen</p>
              <p>○ Fotografie</p>
              <p>○ Advertentie</p>
            </CardContent>
          </Card>
        </section>
        <section className="mt-16 grid gap-6 md:grid-cols-3">
          <div>
            <h2 className="text-xl font-semibold">Auto&apos;s blijven onnodig staan</h2>
            <p className="mt-2 text-slate-600">Zonder strak proces duurt voorbereiding langer dan nodig.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Informatie zit overal</h2>
            <p className="mt-2 text-slate-600">Taken verdwijnen in WhatsApp, mondelinge afspraken en losse lijstjes.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold">Niemand heeft volledig overzicht</h2>
            <p className="mt-2 text-slate-600">Iedereen werkt hard, maar managers moeten nog steeds rondvragen.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
