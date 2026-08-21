import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-items-center p-6 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Pagina niet gevonden</h1>
        <p className="mt-2 text-slate-600">De opgevraagde pagina bestaat niet of is niet toegankelijk.</p>
        <Link href="/app" className="mt-4 inline-block text-blue-600">
          Terug naar overzicht
        </Link>
      </div>
    </div>
  );
}
