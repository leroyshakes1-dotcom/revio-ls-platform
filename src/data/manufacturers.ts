export interface Manufacturer {
  slug: string;
  name: string;
  country: string;
  reliabilityScore: number;
  desertPerformanceScore: number;
  partsAvailability: string;
  description: string;
  popularModels: string[];
  commonIssues: string[];
  recommendedServiceInterval: string;
  activeListingsCount: number;
}

export const MOCK_MANUFACTURERS: Manufacturer[] = [
  {
    slug: "toyota",
    name: "Toyota",
    country: "Japan",
    reliabilityScore: 98,
    desertPerformanceScore: 99,
    partsAvailability: "Unmatched across all 14 Namibian regions",
    description:
      "The undisputed king of the Namibian automotive landscape. Renowned for bulletproof ladder-frame durability, high ground clearance, and unmatched parts support across remote regions like Kaokoland and the Namib Desert.",
    popularModels: ["Hilux 2.8 GD-6", "Land Cruiser 79 / 300 Series", "Prado 2.8D", "Fortuner", "Corolla Cross"],
    commonIssues: [
      "DPF (Diesel Particulate Filter) clogging on short urban Windhoek commutes",
      "Injectors require high-quality low-sulphur (50ppm) diesel to prevent premature wear",
      "Factory leaf spring squeak after heavy gravel or sand corridor driving",
    ],
    recommendedServiceInterval: "10,000 km or 12 months",
    activeListingsCount: 42,
  },
  {
    slug: "ford",
    name: "Ford",
    country: "USA / South Africa (Silverton)",
    reliabilityScore: 90,
    desertPerformanceScore: 94,
    partsAvailability: "Excellent via Pupkewitz Ford Windhoek & coastal branches",
    description:
      "Ford is a powerhouse in the Southern African bakkie segment. The Ranger and Everest deliver class-leading interior tech, Fox Live Valve suspension in Raptor variants, and robust high-speed gravel road stability.",
    popularModels: ["Ranger 2.0 Bi-Turbo / V6 3.0", "Ranger Raptor 3.0 Twin-Turbo", "Everest Platinum 4WD", "Mustang GT 5.0"],
    commonIssues: [
      "10-Speed automatic transmission requires latest TCM software calibration to avoid low-gear hunting",
      "EGR (Exhaust Gas Recirculation) valve build-up on older 3.2 TDCi powerplants",
      "Charge air cooler pipes susceptible to hardening under extreme Kalahari heat",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 28,
  },
  {
    slug: "mercedes-benz",
    name: "Mercedes-Benz",
    country: "Germany",
    reliabilityScore: 91,
    desertPerformanceScore: 88,
    partsAvailability: "Strong via M+Z Motors Windhoek & coastal hubs",
    description:
      "The benchmark for executive prestige, highway touring refinement, and off-road royalty with the iconic G-Class. Features state-of-the-art 4MATIC all-wheel drive, EQ mild-hybrid powertrains, and cutting-edge MBUX intelligence.",
    popularModels: ["GLC 220d / 300 4MATIC", "GLE 400d / 450", "G 63 AMG", "C 200 / C 300", "A 45 S AMG"],
    commonIssues: [
      "AIRMATIC suspension air bellows dry out and leak after 120,000 km in arid climates",
      "Auxiliary battery failure messages due to intense cabin pre-cooling loads",
      "Brake dust accumulation and sensor sensitivity in coastal Swakopmund mist",
    ],
    recommendedServiceInterval: "15,000 km or 12 months (Assyst Plus)",
    activeListingsCount: 19,
  },
  {
    slug: "bmw",
    name: "BMW",
    country: "Germany / South Africa (Rosslyn)",
    reliabilityScore: 89,
    desertPerformanceScore: 86,
    partsAvailability: "Established dealer support via Novel Motor Company Windhoek",
    description:
      "The benchmark for dynamic driver engagement, sheer driving pleasure, and high-performance xDrive capability. Exceptional high-speed B1 corridor cruisers with acclaimed B58 inline-6 and modular diesel engines.",
    popularModels: ["X3 xDrive20d / M40i", "X5 xDrive30d / M50d", "320d / 330i M Sport", "M4 Competition", "M2 Coupé"],
    commonIssues: [
      "Plastic coolant hose expansion fittings degrade under sustained 40°C summer heat",
      "Oil filter housing gasket leaks around 100,000 km mark",
      "Run-flat tyre sidewall bubbling on unexpected potholes outside tar corridors",
    ],
    recommendedServiceInterval: "Condition-Based Servicing (Approx 15,000 km)",
    activeListingsCount: 24,
  },
  {
    slug: "isuzu",
    name: "Isuzu",
    country: "Japan / South Africa (Gqeberha)",
    reliabilityScore: 97,
    desertPerformanceScore: 96,
    partsAvailability: "Extensive agricultural & commercial network nationwide",
    description:
      "Legendary for bulletproof industrial-grade reliability. The D-Max 3.0 Ddi is built on heavy-duty commercial truck heritage, making it the choice of commercial fleet operators, farmers, and long-distance safari guides.",
    popularModels: ["D-Max 3.0 Ddi V-Cross 4x4", "D-Max 1.9 Ddi LSE", "MU-X 3.0 4WD SUV", "KB 300 D-TEQ"],
    commonIssues: [
      "Intercooler silicone pipe hose clamp loosening after prolonged washboard gravel runs",
      "Infotainment Apple CarPlay disconnection over bumpy terrain",
      "Rear leaf spring shackle bushes wear out with continuous max-payload mining usage",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 16,
  },
  {
    slug: "volkswagen",
    name: "Volkswagen",
    country: "Germany / South Africa (Kariega)",
    reliabilityScore: 91,
    desertPerformanceScore: 90,
    partsAvailability: "High volume availability across nationwide dealer network",
    description:
      "Volkswagen dominates everyday Namibian urban and long-haul commuting. The Amarok V6 TDI delivers 580 Nm of effortless towing power, while the Polo and Golf platforms are beloved for fuel economy and hot-hatch punch.",
    popularModels: ["Amarok 3.0 V6 TDI 4MOTION", "Golf 8 GTI / R", "Tiguan 2.0 TDI 4MOTION", "Polo GTI 2.0 TSI", "Touareg V6 TDI"],
    commonIssues: [
      "Water pump and thermostat housing plastic cracking on EA888 petrol engines",
      "DSG dual-clutch mechatronics unit fluid requires strict 60,000 km flush cycles",
      "Sunroof drain tubes clog from fine red Kalahari dust, requiring regular purging",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 31,
  },
  {
    slug: "porsche",
    name: "Porsche",
    country: "Germany",
    reliabilityScore: 94,
    desertPerformanceScore: 91,
    partsAvailability: "Specialist support via Porsche Centre & certified European techs",
    description:
      "The pinnacle of German engineering precision. Porsche combines supercar racetrack pace with everyday drivability. The Cayenne and Macan offer surprisingly formidable off-road prowess in Namib sand dunes when equipped with air suspension.",
    popularModels: ["911 Carrera S / GT3 (992)", "Cayenne GTS / Turbo E-Hybrid", "Macan GTS", "Panamera 4S", "718 Cayman GT4"],
    commonIssues: [
      "Transfer case hesitation on early Cayenne generations (rectified in newer models)",
      "PDK transmission fluid requires specialized temperature-fill protocols",
      "PCCB (Ceramic) brake discs must be inspected for fine stone chips from gravel bypasses",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 8,
  },
  {
    slug: "land-rover",
    name: "Land Rover",
    country: "United Kingdom",
    reliabilityScore: 86,
    desertPerformanceScore: 95,
    partsAvailability: "Novel Motor Company Land Rover Windhoek",
    description:
      "The undisputed global emblem of luxury overland adventure. Terrain Response 2, adjustable air suspension, and wading depth of up to 900mm make the new Defender 110/130 and Range Rover peerless overland expedition vehicles.",
    popularModels: ["Defender 110 D300 / V8", "Range Rover Sport D350 / P530", "Range Rover Autobiography", "Discovery 5 D300"],
    commonIssues: [
      "Air suspension compressor over-cycling when carrying roof top tents over corrugated tracks",
      "Pivi Pro software OTA (over-the-air) update interruptions in weak GSM areas",
      "Front lower control arm bushes require replacement under aggressive off-road duty",
    ],
    recommendedServiceInterval: "16,000 km or 12 months",
    activeListingsCount: 14,
  },
  {
    slug: "kia",
    name: "KIA",
    country: "South Korea",
    reliabilityScore: 93,
    desertPerformanceScore: 87,
    partsAvailability: "Rapidly growing network via KIA Namibia (Windhoek & coast)",
    description:
      "KIA has transformed into a design and technology leader with exceptional 5-year warranties. The Sportage and Sorento offer striking digital cockpits, smooth multi-link suspensions, and punchy turbodiesel efficiency.",
    popularModels: ["Sportage 1.6 T-GDi / CRDi", "Sorento 2.2 CRDi AWD", "Seltos 1.5 CRDi", "Carnival 2.2 CRDi VIP Lounge", "Sonet 1.0T"],
    commonIssues: [
      "Dry Dual-Clutch Transmission (7-DCT) clutch shudder during stop-start hill starts",
      "Steering column flexible rubber coupler wear around 80,000 km",
      "Rear parking camera lens hazing from high UV exposure",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 15,
  },
  {
    slug: "foton",
    name: "Foton",
    country: "China",
    reliabilityScore: 87,
    desertPerformanceScore: 89,
    partsAvailability: "Pupkewitz Commercial / Foton Windhoek",
    description:
      "Rapidly rising value contender in the Southern African commercial bakkie sector. The Tunland G7 and G9 pair Aucan 2.0L turbo-diesel powertrains with genuine ZF 8-speed automatic gearboxes and BorgWarner 4x4 transfer cases.",
    popularModels: ["Tunland G7 4x4 Auto", "Tunland G9 Double Cab", "View CS2 Minibus", "Aumark Light Commercial"],
    commonIssues: [
      "ECU throttle pedal lag mapped conservatively from factory for emissions",
      "OEM replacement body panel supply lead times longer than Japanese incumbents",
      "Factory suspension setup is stiff without at least 150kg payload in the bed",
    ],
    recommendedServiceInterval: "10,000 km or 12 months",
    activeListingsCount: 11,
  },
  {
    slug: "nissan",
    name: "Nissan",
    country: "Japan / South Africa (Rosslyn)",
    reliabilityScore: 92,
    desertPerformanceScore: 95,
    partsAvailability: "Broad support across Novel Nissan & regional agents",
    description:
      "Home to the mighty Patrol Y62 5.6L V8 and the locally built Navara Pro-4X. The Patrol is the definitive luxury dune conqueror for Sandwich Harbour and the Skeleton Coast, while the Navara offers multi-link coil rear suspension.",
    popularModels: ["Patrol 5.6L V8 LE 4WD", "Navara PRO-4X 2.5 DDTi", "Magnite 1.0 Turbo", "X-Trail 2.5 AWD", "NP200 1.6 8V"],
    commonIssues: [
      "Patrol V8 high fuel consumption in deep sand driving (18-24 L/100km expected)",
      "Navara intercooler hose split under prolonged boost loads on 2.5 models",
      "CVT (Continuously Variable Transmission) on older X-Trail petrol units requires regular fluid flushes",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 18,
  },
  {
    slug: "hyundai",
    name: "Hyundai",
    country: "South Korea",
    reliabilityScore: 93,
    desertPerformanceScore: 87,
    partsAvailability: "Novel Hyundai Windhoek & coastal branches",
    description:
      "Known for outstanding powertrain warranties and high equipment levels. The Santa Fe, Tucson, and Staria represent cutting-edge family transport with bulletproof 2.2 R-Series diesel engines and HTRAC AWD.",
    popularModels: ["Tucson 2.0 Elite / N-Line", "Santa Fe 2.2 CRDi Executive", "Staria 2.2 CRDi Luxury Bus", "Grand Creta 2.0", "Venue 1.0T"],
    commonIssues: [
      "Dual-clutch actuator recalibration needed after 70,000 km on DCT variants",
      "Electronic parking brake actuator motor corrosion after coastal saltwater air exposure",
      "Panoramic sunroof rails require periodic lubrication to eliminate chassis flex noise",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 14,
  },
  {
    slug: "audi",
    name: "Audi",
    country: "Germany",
    reliabilityScore: 90,
    desertPerformanceScore: 89,
    partsAvailability: "Audi Centre Windhoek & accredited VAG specialists",
    description:
      "Vorsprung durch Technik. Audi's iconic quattro permanent all-wheel drive, lightweight ASF aluminum architectures, and five-cylinder turbo icons (RS3/TT RS) offer exhilarating performance and luxury.",
    popularModels: ["RS3 Sportback 2.5 TFSI quattro", "Q5 40 TDI quattro", "Q7 / Q8 55 TFSI / 45 TDI", "A4 2.0 TFSI S-Line", "RS6 Avant 4.0 TFSI"],
    commonIssues: [
      "EA888 thermostat housing and water pump module seepage around 90,000 km",
      "Air suspension height sensors get contaminated with fine gravel dust",
      "Quattro sports differential clutch pack oil service required at 60,000 km intervals",
    ],
    recommendedServiceInterval: "15,000 km or 12 months",
    activeListingsCount: 12,
  },
];
