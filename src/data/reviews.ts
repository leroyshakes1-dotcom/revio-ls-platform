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
    id: "rev-1",
    title: "Toyota Hilux GR-Sport vs Ford Ranger Raptor: Namibian Desert Battle",
    subtitle: "Testing high-speed dune suspension telemetry and twin-turbo performance in Swakopmund.",
    summary: "We pushed both performance bakkies through extreme desert trails, dunes, and gravel roads. Watch full telemetry video analysis.",
    description: "In-depth road test and high-speed sand dune test across Swakopmund and Sandwich Harbour corridors. Telemetry analysis, chassis flex, damper temperature testing, and long-range Namibian expedition assessment.",
    category: "Performance Bakkies",
    coverImage: "https://img.youtube.com/vi/tgbNymZ7vqY/maxresdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/tgbNymZ7vqY",
    youtubeId: "tgbNymZ7vqY",
    rating: 9.6,
    readTime: "8 min watch",
    author: "Patrick Ileka",
    date: "2026"
  },
  {
    id: "rev-2",
    title: "Porsche 911 GT3 RS: Windhoek Track Day Analysis",
    subtitle: "9,000 RPM naturally aspirated scream at 1,500m altitude.",
    summary: "Detailed lap breakdown, aero downforce telemetry, and track impressions on Namibian tarmac.",
    description: "Track day telemetry and high-altitude aerodynamic validation. Exploring the 9,000 RPM 4.0L atmospheric flat-six on open Namibian tar and closed circuit apexes.",
    category: "Supercars",
    coverImage: "https://img.youtube.com/vi/ScMzIvxBSi4/maxresdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/ScMzIvxBSi4",
    youtubeId: "ScMzIvxBSi4",
    rating: 9.9,
    readTime: "12 min watch",
    author: "Patrick Ileka",
    date: "2026"
  },
  {
    id: "rev-3",
    title: "Land Cruiser 300 GR-Sport: 2,000km Namib Overlanding Test",
    subtitle: "Twin-turbo diesel torque across Skeleton Coast sand dunes and rocky passes.",
    summary: "Is the LC300 worth N$ 2.1M? We put it through 2,000km of harsh Namibian overlanding trails.",
    description: "2,000km overlanding expedition across the Skeleton Coast and Kaokoland. Testing E-KDSS articulation, low-range crawl control, and real-world fuel range with roof loads.",
    category: "4x4 & Offroad",
    coverImage: "https://img.youtube.com/vi/L_LUpnjgPso/maxresdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/L_LUpnjgPso",
    youtubeId: "L_LUpnjgPso",
    rating: 9.4,
    readTime: "10 min watch",
    author: "Patrick Ileka",
    date: "2026"
  }
];

export const MOCK_NEWS: LSReview[] = [
  {
    id: "news-1",
    title: "Namibia Auto Industry Report 2026: SUV Demand Surges 34%",
    category: "Industry News",
    date: "August 2026",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    summary: "New car vehicle sales in Windhoek reach 5-year high led by hybrid 4x4 vehicles.",
    author: "Patrick Ileka"
  }
];
