import { createVehicleAction } from "@/app/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function NewVehiclePage() {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-semibold">Voertuig toevoegen</h1>
      <form action={createVehicleAction} className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Voertuiggegevens</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm">Kenteken</label>
              <Input name="licensePlate" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Voorraadnummer</label>
              <Input name="stockNumber" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Merk *</label>
              <Input name="make" required />
            </div>
            <div>
              <label className="mb-1 block text-sm">Model *</label>
              <Input name="model" required />
            </div>
            <div>
              <label className="mb-1 block text-sm">Uitvoering</label>
              <Input name="variant" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Bouwjaar</label>
              <Input name="year" type="number" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Kilometerstand</label>
              <Input name="mileage" type="number" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Kleur</label>
              <Input name="color" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Brandstof</label>
              <Input name="fuelType" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Transmissie</label>
              <Input name="transmission" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Datum binnenkomst *</label>
              <Input name="arrivalDate" type="date" required />
            </div>
            <div>
              <label className="mb-1 block text-sm">Doeldatum verkoopklaar</label>
              <Input name="targetReadyDate" type="date" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Staat bij binnenkomst</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm">Aantal sleutels</label>
              <Input name="intakeNumberOfKeys" type="number" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Onderhoudshistorie</label>
              <select name="intakeServiceHistory" className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm">
                <option value="UNKNOWN">Onbekend</option>
                <option value="YES">Ja</option>
                <option value="NO">Nee</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm">Waarschuwingslampjes</label>
              <select name="intakeWarningLights" className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm">
                <option value="">Onbekend</option>
                <option value="yes">Ja</option>
                <option value="no">Nee</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm">Zichtbare schade</label>
              <select name="intakeVisibleDamage" className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm">
                <option value="">Onbekend</option>
                <option value="yes">Ja</option>
                <option value="no">Nee</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm">Brandstofniveau (%)</label>
              <Input name="intakeFuelLevel" type="number" min={0} max={100} />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm">Algemene notities</label>
              <Textarea name="intakeNotes" rows={4} />
            </div>
          </CardContent>
        </Card>
        <Button type="submit">Voertuig toevoegen</Button>
      </form>
    </div>
  );
}
