export interface LSReview {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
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
    category: "Performance Bakkies",
    coverImage: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/tgbNymZ7vqY",
    youtubeId: "tgbNymZ7vqY",
    rating: 9.6,
    readTime: "8 min watch",
    author: "Liam Steenkamp"
  },
  {
    id: "rev-2",
    title: "Porsche 911 GT3 RS: Windhoek Track Day Analysis",
    subtitle: "9,000 RPM naturally aspirated scream at 1,500m altitude.",
    summary: "Detailed lap breakdown, aero downforce telemetry, and track impressions on Namibian tarmac.",
    category: "Supercars",
    coverImage: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/ScMzIvxBSi4",
    youtubeId: "ScMzIvxBSi4",
    rating: 9.9,
    readTime: "12 min watch",
    author: "Liam Steenkamp"
  },
  {
    id: "rev-3",
    title: "Land Cruiser 300 GR-Sport: 2,000km Namib Overlanding Test",
    subtitle: "Twin-turbo diesel torque across Skeleton Coast sand dunes and rocky passes.",
    summary: "Is the LC300 worth N$ 2.1M? We put it through 2,000km of harsh Namibian overlanding trails.",
    category: "4x4 & Offroad",
    coverImage: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
    videoUrl: "https://www.youtube.com/embed/L_LUpnjgPso",
    youtubeId: "L_LUpnjgPso",
    rating: 9.4,
    readTime: "10 min watch",
    author: "Liam Steenkamp"
  }
];

export const MOCK_NEWS: LSReview[] = [
  {
    id: "news-1",
    title: "Namibia Auto Industry Report 2026: SUV Demand Surges 34%",
    category: "Industry News",
    date: "August 2026",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    summary: "New car vehicle sales in Windhoek reach 5-year high led by hybrid 4x4 vehicles."
  }
];
