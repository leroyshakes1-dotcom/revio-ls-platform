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
    dealership: "Indongo Toyota Windhoek",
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
    dealership: "PUPKEWITZ Motor Division Swakopmund",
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
    dealership: "L.S Performance Exotics Windhoek",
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
  },
  {
    id: "veh-4",
    title: "2024 BMW M4 Competition xDrive Coupe",
    price: 1850000,
    marketPrice: 1980000,
    make: "BMW",
    model: "M4 Competition",
    year: 2024,
    mileage: 8900,
    location: "Windhoek",
    dealership: "M&Z Motors BMW Windhoek",
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Coupe",
    horsepower: 503,
    color: "Isle of Man Green",
    vin: "WBS43AY020FJ81294",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    dealScore: 9.5
  },
  {
    id: "veh-5",
    title: "2023 Mercedes-AMG G 63 V8 Biturbo",
    price: 3450000,
    marketPrice: 3650000,
    make: "Mercedes-Benz",
    model: "G-Class G63 AMG",
    year: 2023,
    mileage: 14200,
    location: "Windhoek",
    dealership: "M&Z Motors Mercedes-Benz",
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "SUV",
    horsepower: 577,
    color: "Obsidian Black Metallic",
    vin: "W1N4632761X392810",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    dealScore: 9.7
  },
  {
    id: "veh-6",
    title: "2023 Land Rover Defender 110 D300 HSE 4x4",
    price: 1480000,
    marketPrice: 1550000,
    make: "Land Rover",
    model: "Defender 110",
    year: 2023,
    mileage: 22000,
    location: "Walvis Bay",
    dealership: "PUPKEWITZ Auto Walvis Bay",
    fuelType: "Diesel",
    transmission: "Automatic",
    bodyType: "SUV",
    horsepower: 296,
    color: "Pangea Green",
    vin: "SALWR2SE4PA918234",
    conditionBadge: "Gold",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    dealScore: 9.2
  },
  {
    id: "veh-7",
    title: "2024 Isuzu D-Max 3.0 Ddi V-Cross 4x4 Auto",
    price: 765000,
    marketPrice: 810000,
    make: "Isuzu",
    model: "D-Max",
    year: 2024,
    mileage: 9500,
    location: "Ondangwa",
    dealership: "Indongo Isuzu Ondangwa",
    fuelType: "Diesel",
    transmission: "Automatic",
    bodyType: "Bakkie",
    horsepower: 188,
    color: "Valencia Orange",
    vin: "MP1TFR87JPT012984",
    conditionBadge: "Gold",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    dealScore: 9.1
  },
  {
    id: "veh-8",
    title: "2022 Volkswagen Golf 8 R 2.0 TSI 4Motion DSG",
    price: 725000,
    marketPrice: 770000,
    make: "Volkswagen",
    model: "Golf R",
    year: 2022,
    mileage: 26000,
    location: "Windhoek",
    dealership: "PUPKEWITZ Volkswagen Windhoek",
    fuelType: "Petrol",
    transmission: "Automatic",
    bodyType: "Hatchback",
    horsepower: 315,
    color: "Lapiz Blue Metallic",
    vin: "WVWZZZCDZNW091823",
    conditionBadge: "Gold",
    sellerType: "Certified Dealer",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    dealScore: 9.3
  }
];
