import Link from "next/link";
import { registerAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <form
        action={registerAction}
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 space-y-4"
      >
        <h1 className="text-2xl font-semibold">Registreren</h1>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm">Voornaam</label>
            <Input name="firstName" required />
          </div>
          <div>
            <label className="mb-1 block text-sm">Achternaam</label>
            <Input name="lastName" required />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm">E-mail</label>
          <Input name="email" type="email" required />
        </div>
        <div>
          <label className="mb-1 block text-sm">Wachtwoord</label>
          <Input name="password" type="password" required />
        </div>
        <Button type="submit" className="w-full">
          Account aanmaken
        </Button>
        <p className="text-sm text-slate-600">
          Al een account?{" "}
          <Link href="/inloggen" className="text-blue-600">
            Inloggen
          </Link>
        </p>
      </form>
    </div>
  );
}
