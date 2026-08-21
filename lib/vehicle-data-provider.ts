export type VehicleLookupResult = {
  make?: string;
  model?: string;
  year?: number;
  fuelType?: string;
};

export interface VehicleDataProvider {
  lookupByLicensePlate(licensePlate: string): Promise<VehicleLookupResult | null>;
}

class ManualOnlyVehicleDataProvider implements VehicleDataProvider {
  async lookupByLicensePlate() {
    return null;
  }
}

export const vehicleDataProvider: VehicleDataProvider = new ManualOnlyVehicleDataProvider();
