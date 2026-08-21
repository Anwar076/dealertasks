import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen grid place-items-center px-4">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Wachtwoord vergeten</h1>
        <p className="text-sm text-slate-600">
          Vul je e-mailadres in. Als er een account bestaat, ontvang je instructies om je wachtwoord te resetten.
        </p>
        <Input type="email" placeholder="naam@bedrijf.nl" />
        <Button className="w-full">Verstuur resetlink</Button>
      </div>
    </div>
  );
}
