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

export const MOCK_VEHICLES: Vehicle[] = [
  {
    id: "veh-glc-2026",
    title: "2026 Mercedes-Benz GLC 200 Avantgarde 4MATIC",
    price: 1100000,
    marketPrice: 1180000,
    make: "Mercedes-Benz",
    model: "GLC 200",
    year: 2026,
    mileage: 1500,
    location: "Windhoek",
    dealership: "M&Z Motors Mercedes-Benz Windhoek",
    fuelType: "Mild Hybrid Petrol (2.0L Turbo)",
    transmission: "9-Speed 9G-TRONIC Automatic",
    bodyType: "SUV",
    horsepower: 204,
    color: "High-Tech Silver Metallic",
    vin: "W1N2546051R019283",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "new",
    heroImage: "https://i.ytimg.com/vi/mxXhxszyen4/hqdefault.jpg",
    images: [
      "https://i.ytimg.com/vi/mxXhxszyen4/hqdefault.jpg",
      "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80"
    ],
    youtube_video_id: "mxXhxszyen4",
    featured: true,
    dealScore: 9.6,
    inspectionScore: 98,
    description: "Official L.S Performance road test vehicle. Features 4MATIC all-wheel-drive, MBUX navigation, AMG styling package, and full factory Mercedes-Benz Namibia warranty.",
    specs: {
      engine: "2.0L 4-Cylinder Turbo Mild-Hybrid",
      horsepower: 204,
      torque: 320,
      drivetrain: "4MATIC All-Wheel Drive",
      fuelConsumption: "7.3 L/100km",
      acceleration: "7.8s (0-100 km/h)",
      topSpeed: "221 km/h"
    }
  },
  {
    id: "veh-m340i-2026",
    title: "2026 BMW M340i xDrive Sedan LCI",
    price: 1350000,
    marketPrice: 1420000,
    make: "BMW",
    model: "M340i",
    year: 2026,
    mileage: 3200,
    location: "Windhoek",
    dealership: "M&Z Motors BMW Windhoek",
    fuelType: "Petrol (3.0L B58 TwinPower Turbo)",
    transmission: "8-Speed Steptronic Sport",
    bodyType: "Sedan",
    horsepower: 382,
    color: "Portimao Blue Metallic",
    vin: "WBA53AY060FS91823",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "new",
    heroImage: "https://i.ytimg.com/vi/Gn_nutvYRSg/hqdefault.jpg",
    images: [
      "https://i.ytimg.com/vi/Gn_nutvYRSg/hqdefault.jpg",
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80"
    ],
    youtube_video_id: "Gn_nutvYRSg",
    featured: true,
    dealScore: 9.7,
    inspectionScore: 98,
    description: "High-performance sports sedan powered by the legendary B58 inline-6 turbo engine with xDrive intelligent AWD and M Sport differential.",
    specs: {
      engine: "3.0L Inline-6 TwinPower Turbo (B58)",
      horsepower: 382,
      torque: 500,
      drivetrain: "xDrive Intelligent AWD",
      fuelConsumption: "8.0 L/100km",
      acceleration: "4.4s (0-100 km/h)",
      topSpeed: "250 km/h"
    }
  },
  {
    id: "veh-tasman-2026",
    title: "2026 KIA Tasman X-Pro 4x4 Double Cab",
    price: 890000,
    marketPrice: 940000,
    make: "KIA",
    model: "Tasman X-Pro",
    year: 2026,
    mileage: 500,
    location: "Windhoek",
    dealership: "PUPKEWITZ KIA Windhoek",
    fuelType: "Turbodiesel (2.2L CRDi)",
    transmission: "8-Speed Automatic",
    bodyType: "Bakkie",
    horsepower: 210,
    color: "Desert Sand Tan",
    vin: "KNAKT81AMP5918234",
    conditionBadge: "Platinum",
    sellerType: "Certified Dealer",
    listingCategory: "new",
    heroImage: "https://i.ytimg.com/vi/HWoyFd2jaZw/hqdefault.jpg",
    images: [
      "https://i.ytimg.com/vi/HWoyFd2jaZw/hqdefault.jpg",
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"
    ],
    youtube_video_id: "HWoyFd2jaZw",
    featured: true,
    dealScore: 9.5,
    inspectionScore: 96,
    description: "The all-new rugged 4x4 bakkie engineered for extreme Namibian terrain. Features locking rear differential, terrain mode select, and 3.5-tonne towing capacity.",
    specs: {
      engine: "2.2L CRDi Turbodiesel",
      horsepower: 210,
      torque: 440,
      drivetrain: "4x4 with Low Range & Rear Diff Lock",
      fuelConsumption: "8.2 L/100km",
      acceleration: "9.2s (0-100 km/h)",
      topSpeed: "185 km/h"
    }
  },
  {
    id: "veh-tunland-v7",
    title: "2026 Foton Tunland V7 Hybrid 4x4 Double Cab",
    price: 680000,
    marketPrice: 720000,
    make: "Foton",
    model: "Tunland V7",
    year: 2026,
    mileage: 1800,
    location: "Windhoek",
    dealership: "Foton Motors Namibia",
    fuelType: "Hybrid Diesel (2.0L + 48V)",
    transmission: "8-Speed ZF Automatic",
    bodyType: "Bakkie",
    horsepower: 175,
    color: "Pearl White",
    vin: "LFBX2A5E2P9028341",
    conditionBadge: "Gold",
    sellerType: "Certified Dealer",
    listingCategory: "new",
    heroImage: "https://i.ytimg.com/vi/g0GRY5IT4bo/hqdefault.jpg",
    images: [
      "https://i.ytimg.com/vi/g0GRY5IT4bo/hqdefault.jpg",
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"
    ],
    youtube_video_id: "g0GRY5IT4bo",
    featured: true,
    dealScore: 9.3,
    inspectionScore: 95,
    description: "Full-size luxury double cab bakkie with 48V mild hybrid diesel powertrain, ZF 8-speed transmission, and ultra-spacious leather interior.",
    specs: {
      engine: "2.0L Turbocharged Diesel + 48V Hybrid",
      horsepower: 175,
      torque: 450,
      drivetrain: "BorgWarner 4WD System",
      fuelConsumption: "7.8 L/100km",
      acceleration: "9.8s (0-100 km/h)",
      topSpeed: "175 km/h"
    }
  },
  {
    id: "veh-tunland-g7",
    title: "2026 Foton Tunland G7 4x4 Double Cab",
    price: 540000,
    marketPrice: 580000,
    make: "Foton",
    model: "Tunland G7",
    year: 2026,
    mileage: 2100,
    location: "Swakopmund",
    dealership: "Foton Motors Namibia",
    fuelType: "Diesel (2.0L Turbo)",
    transmission: "6-Speed Automatic",
    bodyType: "Bakkie",
    horsepower: 161,
    color: "Titanium Grey",
    vin: "LFBX2A4E0P9019283",
    conditionBadge: "Gold",
    sellerType: "Certified Dealer",
    listingCategory: "new",
    heroImage: "https://i.ytimg.com/vi/VqpHYXJCFpU/hqdefault.jpg",
    images: [
      "https://i.ytimg.com/vi/VqpHYXJCFpU/hqdefault.jpg",
      "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80"
    ],
    youtube_video_id: "VqpHYXJCFpU",
    featured: false,
    dealScore: 9.4,
    inspectionScore: 94,
    description: "Exceptional value 4x4 double cab built for commercial reliability and recreational off-roading across Namibia.",
    specs: {
      engine: "2.0L Aucan Turbodiesel",
      horsepower: 161,
      torque: 390,
      drivetrain: "Electronic Shift-on-the-fly 4x4",
      fuelConsumption: "8.0 L/100km",
      acceleration: "10.4s (0-100 km/h)",
      topSpeed: "170 km/h"
    }
  },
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
    fuelType: "Diesel (2.8L GD-6)",
    transmission: "6-Speed Automatic with Paddle Shift",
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
    dealScore: 9.4,
    inspectionScore: 97,
    description: "Wide-body GR-Sport edition featuring upgraded Gazoo Racing monotube suspension, GR sports leather seats, JBL premium audio, and full Toyota service history.",
    specs: {
      engine: "2.8L 4-Cylinder D-4D Turbodiesel",
      horsepower: 221,
      torque: 550,
      drivetrain: "4WD with Rear Differential Lock",
      fuelConsumption: "8.4 L/100km",
      acceleration: "9.5s (0-100 km/h)",
      topSpeed: "185 km/h"
    }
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
    fuelType: "Petrol (3.0L Twin-Turbo V6)",
    transmission: "10-Speed Automatic",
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
    dealScore: 9.6,
    inspectionScore: 98,
    description: "Baja-mode ready Raptor featuring Fox Live Valve 2.5-inch internal bypass dampers, twin active exhaust, front & rear diff locks, and SYNC 4A touchscreen.",
    specs: {
      engine: "3.0L Twin-Turbo EcoBoost V6",
      horsepower: 392,
      torque: 583,
      drivetrain: "Permanent 4WD with Front & Rear E-Lockers",
      fuelConsumption: "11.5 L/100km",
      acceleration: "6.0s (0-100 km/h)",
      topSpeed: "180 km/h"
    }
  },
  {
    id: "veh-private-1",
    title: "2023 Isuzu D-MAX 3.0 Ddi V-Cross 4x4 Double Cab",
    price: 685000,
    marketPrice: 730000,
    make: "Isuzu",
    model: "D-MAX V-Cross",
    year: 2023,
    mileage: 29000,
    location: "Walvis Bay",
    dealership: "Revio Private Seller Verified",
    fuelType: "Diesel (3.0L Ddi)",
    transmission: "6-Speed Automatic",
    bodyType: "Bakkie",
    horsepower: 190,
    color: "Valencia Orange",
    vin: "AHTISUZU30918234",
    conditionBadge: "Platinum",
    sellerType: "Private Seller",
    listingCategory: "used",
    heroImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    dealScore: 9.2,
    inspectionScore: 95,
    description: "Privately owned, 1 single owner from new in Walvis Bay. Full agency service record at Pupkewitz Isuzu. Includes canopy, rubberized bin, and towbar.",
    specs: {
      engine: "3.0L 4-Cylinder Ddi Turbodiesel",
      horsepower: 190,
      torque: 450,
      drivetrain: "4x4 with Rear Diff Lock",
      fuelConsumption: "8.1 L/100km",
      acceleration: "10.0s (0-100 km/h)",
      topSpeed: "180 km/h"
    }
  }
];
