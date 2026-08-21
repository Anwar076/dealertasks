import Link from "next/link";

export function MarketingPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-xl font-semibold">
            Dealer<span className="text-blue-600">Tasks</span>
          </Link>
          <nav className="flex gap-4 text-sm text-slate-700">
            <Link href="/product">Product</Link>
            <Link href="/werkwijze">Werkwijze</Link>
            <Link href="/prijzen">Prijzen</Link>
            <Link href="/inloggen">Inloggen</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="text-3xl font-semibold text-[#0B1220]">{title}</h1>
        {subtitle ? <p className="mt-3 text-slate-600">{subtitle}</p> : null}
        <div className="mt-8 space-y-6 text-slate-700">{children}</div>
      </main>
    </div>
  );
}
