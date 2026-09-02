export interface Vehicle {
  id: string;
  title: string;
  price: number;
  marketPrice: number;
  make: string;
  model: string;
  year: number;
  mileage: number;
  location: string;
  dealership: string;
  fuelType: string;
  transmission: string;
  bodyType: string;
  horsepower: number;
  color: string;
  vin: string;
  conditionBadge: string;
  sellerType: string;
  listingCategory: string;
  heroImage: string;
  images?: string[];
  featured?: boolean;
  sold?: boolean;
  dealScore?: number;
  inspectionScore?: number;
  youtube_video_id?: string;
  description?: string;
  specs?: {
    engine?: string;
    horsepower?: number;
    torque?: number;
    drivetrain?: string;
    fuelConsumption?: string;
    acceleration?: string;
    topSpeed?: string;
  };
  [key: string]: any;
}

/**
 * @deprecated — All vehicle data now comes exclusively from Supabase (managed via CMS).
 * This empty array is kept only to avoid breaking existing imports.
 * Use getVehicles() from @/lib/data instead.
 */
export const MOCK_VEHICLES: Vehicle[] = [];
