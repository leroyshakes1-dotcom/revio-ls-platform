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
  [key: string]: any;
}

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: "veh-1",
    title: "2024 Toyota Hilux 2.8 GD-6 GR-Sport 4x4 Auto",
    price: 895000,
    marketPrice: 940000,
    make: "Toyota",
    model: "Hilux",
    year: 2024,
    mileage: 12500,
    location: "Windhoek",
    dealership: "Revio Certified Motors",
    fuelType: "Diesel",
    transmission: "Automatic",
    bodyType: "Bakkie",
    horsepower: 221,
    color: "Attitude Black",
    vin: "AHTCB3CD509123456",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80"
    ],
    featured: true,
    dealScore: 9.4
  },
  {
    id: "veh-2",
    title: "2023 Ford Ranger 3.0 V6 EcoBoost Raptor 4WD",
    price: 1085000,
    marketPrice: 1150000,
    make: "Ford",
    model: "Ranger Raptor",
    year: 2023,
    mileage: 18400,
    location: "Swakopmund",
    dealership: "L.S Performance Imports",
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Bakkie",
    horsepower: 392,
    color: "Code Orange",
    vin: "MNBXXMAJ2P1987654",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
    images: [
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80"
    ],
    featured: true,
    dealScore: 9.6
  },
  {
    id: "veh-3",
    title: "2022 Porsche 911 GT3 RS (992)",
    price: 4950000,
    marketPrice: 5200000,
    make: "Porsche",
    model: "911 GT3 RS",
    year: 2022,
    mileage: 4200,
    location: "Windhoek",
    dealership: "L.S Performance Exotics",
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    horsepower: 525,
    color: "White / Red Aero",
    vin: "WP0ZZZ99ZNS293812",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    dealScore: 9.8
  }
];
