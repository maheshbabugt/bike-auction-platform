export type FuelType = "PETROL" | "DIESEL" | "ELECTRIC" | "CNG";

export type BikeCondition = "EXCELLENT" | "GOOD" | "FAIR" | "POOR";

export type Bike = {
  id: string;
  brand: string;
  model: string;
  year: number;
  registrationNumber: string;
  kmsDriven: number;
  fuelType: FuelType;
  condition: BikeCondition;
  basePrice: string | number;
  imageUrl?: string | null;
  description?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
};
