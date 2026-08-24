export interface LSReview {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  description?: string;
  category: string;
  coverImage?: string;
  videoUrl?: string;
  rating?: number;
  readTime?: string;
  author?: string;
  youtubeId?: string;
  date?: string;
  image?: string;
  [key: string]: any;
}

export const MOCK_REVIEWS: LSReview[] = [
  {
    id: "rev-hilux-raptor",
    title: "Toyota Hilux GR-Sport vs Ford Ranger Raptor: Namibian Desert Battle",
    subtitle: "Testing Fox Live Valve vs GR Mono-tube suspension over Swakopmund dunes.",
    summary: "Chief Editor Patrick Ileka conducts extreme high-speed desert dune, gravel pass, and telemetry comparison between Namibia's two ultimate double cab bakkies.",
    description: "In-depth Namibian desert road test across Swakopmund and Sandwich Harbour dune corridors. Full telemetry analysis comparing the 3.0L V6 Twin-Turbo EcoBoost in the Raptor against the 2.8L GD-6 High-Power powertrain in the GR-Sport. Evaluation covers damper thermals, chassis rigidity on high-speed corrugations, dune cresting clearance, and long-range reliability on remote Namibian routes.",
    category: "Performance Bakkies",
    coverImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/tgbNymZ7vqY",
    youtubeId: "tgbNymZ7vqY",
    rating: 9.6,
    readTime: "8 min watch",
    author: "Patrick Ileka",
    date: "August 2026"
  },
  {
    id: "rev-gt3rs",
    title: "Porsche 911 GT3 RS: Windhoek High-Altitude Track & Apex Telemetry",
    subtitle: "9,000 RPM naturally aspirated scream at 1,500m above sea level.",
    summary: "Patrick Ileka evaluates aerodynamic downforce, carbon-ceramic thermal resistance, and lap telemetry under intense Namibian conditions.",
    description: "Track day telemetry and high-altitude aerodynamic validation. Exploring the 9,000 RPM 4.0L atmospheric flat-six on open Namibian tar and closed circuit apexes. Detailed analysis of active aero DRS efficiency in thin highland air, tire temperature buildup, and dual-clutch PDK shift aggression.",
    category: "Supercars",
    coverImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/ScMzIvxBSi4",
    youtubeId: "ScMzIvxBSi4",
    rating: 9.9,
    readTime: "12 min watch",
    author: "Patrick Ileka",
    date: "August 2026"
  },
  {
    id: "rev-lc300",
    title: "Land Cruiser 300 GR-Sport: 2,000km Namibian Expedition Road Test",
    subtitle: "Twin-turbo diesel torque across Skeleton Coast sand dunes and rocky passes.",
    summary: "Is the LC300 the undisputed king of African overland travel? We put it through 2,000km of harsh Kaokoland and desert terrain.",
    description: "2,000km overlanding expedition across the Skeleton Coast and Kaokoland. Testing E-KDSS electronic kinetic dynamic suspension articulation, low-range crawl control on deep coastal sand, and real-world fuel range with heavy expedition loads.",
    category: "4x4 & Offroad",
    coverImage: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/L_LUpnjgPso",
    youtubeId: "L_LUpnjgPso",
    rating: 9.5,
    readTime: "10 min watch",
    author: "Patrick Ileka",
    date: "July 2026"
  },
  {
    id: "rev-m340i",
    title: "BMW M340i xDrive vs Mercedes-AMG C43: Namibian Mountain Pass Duel",
    subtitle: "B58 Inline-6 smoothness vs high-boost 4-cylinder electrification.",
    summary: "Patrick Ileka puts Germany's benchmark sports sedans through high-speed sweeps and technical hill climbs outside Windhoek.",
    description: "Comprehensive back-to-back mountain pass evaluation on the C28 and Khomas Hochland routes. Comparing straight-line acceleration, xDrive all-wheel drive traction on dusty asphalt, brake fade resistance, and long-distance touring refinement.",
    category: "Supercars",
    coverImage: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/mxXhxszyen4",
    youtubeId: "mxXhxszyen4",
    rating: 9.4,
    readTime: "9 min watch",
    author: "Patrick Ileka",
    date: "July 2026"
  },
  {
    id: "rev-tasman",
    title: "Kia Tasman Double Cab 4x4: First Namibian Road & Capability Analysis",
    subtitle: "Can Korea's radical new pickup rival the Hilux and Ranger in Southern Africa?",
    summary: "Technical preview and chassis analysis examining ladder-frame durability, wading depth, and desert payload capability.",
    description: "Extensive engineering breakdown and buyer analysis for the newly launched Kia Tasman. Evaluating 2.2L turbo diesel torque delivery, rear leaf-spring load capacity, desert air filtration, and dealer support network readiness across Namibia.",
    category: "Performance Bakkies",
    coverImage: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    youtubeId: "dQw4w9WgXcQ",
    rating: 9.1,
    readTime: "7 min watch",
    author: "Patrick Ileka",
    date: "June 2026"
  }
];

export const MOCK_NEWS: LSReview[] = [
  {
    id: "news-1",
    title: "Namibian Auto Industry 2026: 4x4 Bakkie & Hybrid Demand Surges 34%",
    category: "Industry News",
    date: "August 2026",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    summary: "New vehicle registration data in Windhoek reveals heavy preference for 150-point certified commercial and hybrid SUVs.",
    author: "Patrick Ileka"
  },
  {
    id: "news-2",
    title: "Desert Dune Driving Regulations: New Environmental Guidelines for Swakopmund",
    category: "Off-Road Guide",
    date: "August 2026",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
    summary: "Ministry of Environment releases updated permit guidelines and tire deflation standards for coastal recreational 4x4 vehicles.",
    author: "Patrick Ileka"
  }
];
