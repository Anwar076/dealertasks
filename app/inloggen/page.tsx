import Link from "next/link";
import { loginAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <form action={loginAction} className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Inloggen</h1>
        <div>
          <label className="mb-1 block text-sm">E-mail</label>
          <Input name="email" type="email" required />
        </div>
        <div>
          <label className="mb-1 block text-sm">Wachtwoord</label>
          <Input name="password" type="password" required />
        </div>
        <Button type="submit" className="w-full">
          Inloggen
        </Button>
        <p className="text-sm text-slate-600">
          Nog geen account?{" "}
          <Link href="/registreren" className="text-blue-600">
            Registreren
          </Link>
        </p>
      </form>
    </div>
  );
}
