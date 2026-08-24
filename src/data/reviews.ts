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
    id: "rev-cla-2026",
    title: "Mercedes-Benz CLA Launch Event (+ GLS & GLC) | L.S Performance Turns 1!",
    subtitle: "Celebrating 1 YEAR of L.S Performance reviewing Mercedes-Benz in Namibia.",
    summary: "We're celebrating 1 YEAR of L.S Performance! Putting the spotlight on the Mercedes-Benz CLA, plus a look back at the GLS and GLC at M&Z Motors.",
    description: "Special 1-year anniversary edition of L.S Performance. Detailed walkaround and road test of the Mercedes-Benz CLA, review highlights of the flagship GLS luxury SUV, and the everyday luxury favorite GLC 200.",
    category: "Supercars",
    coverImage: "https://i.ytimg.com/vi/UnytYXbDsqM/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/UnytYXbDsqM",
    youtubeId: "UnytYXbDsqM",
    rating: 9.8,
    readTime: "10 min watch",
    author: "Patrick Ileka",
    date: "August 2026"
  },
  {
    id: "rev-bmw-x1-2026",
    title: "Should You Buy the 2026 BMW X1?",
    subtitle: "Taking you through everything before you buy — tech, performance & Namibian pricing.",
    summary: "The all-new 2026 BMW X1 reviewed at Pupkewitz BMW. Full exterior styling, iDrive curved display, and driving impressions.",
    description: "Everything you need to know before buying the 2026 BMW X1 in Namibia. Covers exterior design updates, interior quality, digital cockpit technology, space and practicality, and trim level pricing at Pupkewitz BMW.",
    category: "4x4 & Offroad",
    coverImage: "https://i.ytimg.com/vi/1dLShceeYCQ/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/1dLShceeYCQ",
    youtubeId: "1dLShceeYCQ",
    rating: 9.5,
    readTime: "8 min watch",
    author: "Patrick Ileka",
    date: "August 2026"
  },
  {
    id: "rev-glc-2026",
    title: "New 2026 Mercedes-Benz GLC 200 Review | Worth N$1.1 Million?",
    subtitle: "Does the GLC justify its premium price tag on Namibian roads?",
    summary: "The 2026 Mercedes-Benz GLC 200 lands in Namibia with a price tag of N$1.1 million. We break down performance, interior tech, and real-world value.",
    description: "In-depth review and road test of the 2026 Mercedes-Benz GLC 200 Avantgarde 4MATIC. Evaluating mild-hybrid fuel economy, 9G-TRONIC transmission shifts, MBUX infotainment, and ride comfort across Namibian asphalt and dirt routes.",
    category: "4x4 & Offroad",
    coverImage: "https://i.ytimg.com/vi/mxXhxszyen4/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/mxXhxszyen4",
    youtubeId: "mxXhxszyen4",
    rating: 9.6,
    readTime: "9 min watch",
    author: "Patrick Ileka",
    date: "August 2026"
  },
  {
    id: "rev-m340i-2026",
    title: "2026 BMW M340i Review — M3 Performance, Half the Price?",
    subtitle: "Sound quality, handling dynamics, and B58 inline-6 power put through their paces.",
    summary: "Patrick Ileka tests the 2026 BMW M340i to determine if it is the ultimate all-round sports sedan on the Namibian market.",
    description: "Comprehensive performance review of the 382 hp BMW M340i xDrive Sedan. Exhaust sound test, 0-100 km/h acceleration telemetry, xDrive traction on dry and loose surfaces, and comparison against full M division cars.",
    category: "Supercars",
    coverImage: "https://i.ytimg.com/vi/Gn_nutvYRSg/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/Gn_nutvYRSg",
    youtubeId: "Gn_nutvYRSg",
    rating: 9.7,
    readTime: "11 min watch",
    author: "Patrick Ileka",
    date: "August 2026"
  },
  {
    id: "rev-tasman-2026",
    title: "KIA Tasman X-Pro 2026 REVIEW — Is This a Hilux & Ranger KILLER?",
    subtitle: "The all-new Kia Tasman lands in Namibia — is it the new benchmark double cab?",
    summary: "After driving it back to back, this might just be our new favourite bakkie. Full chassis, off-road, and capability breakdown.",
    description: "Detailed evaluation of the 2026 KIA Tasman X-Pro 4x4. Assessing radical exterior styling, 2.2L CRDi diesel pull, rear locking differential performance on steep inclines, and interior tech compared to Hilux and Ranger.",
    category: "Performance Bakkies",
    coverImage: "https://i.ytimg.com/vi/HWoyFd2jaZw/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/HWoyFd2jaZw",
    youtubeId: "HWoyFd2jaZw",
    rating: 9.6,
    readTime: "10 min watch",
    author: "Patrick Ileka",
    date: "July 2026"
  },
  {
    id: "rev-tunland-g7",
    title: "NEW Foton Tunland G7 2026 Review: Can This Chinese Bakkie Beat the Hilux & Ranger?",
    subtitle: "The bakkie that makes Chinese pickups impossible to ignore in Namibia.",
    summary: "We put the Foton Tunland G7 up against Southern Africa's bakkie giants to test value, payload, and off-road capability.",
    description: "Full road and gravel test of the 2026 Foton Tunland G7 4x4 double cab. Testing the 2.0L Aucan turbo diesel, shift-on-the-fly 4WD, commercial load capability, and value proposition compared to traditional market leaders.",
    category: "Performance Bakkies",
    coverImage: "https://i.ytimg.com/vi/VqpHYXJCFpU/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/VqpHYXJCFpU",
    youtubeId: "VqpHYXJCFpU",
    rating: 9.4,
    readTime: "9 min watch",
    author: "Patrick Ileka",
    date: "July 2026"
  },
  {
    id: "rev-tunland-v7",
    title: "Foton Tunland V7 2026 Review | Namibia's Bold New Premium Bakkie?",
    subtitle: "Taking an in-depth look at full-size luxury, hybrid technology, and comfort.",
    summary: "Is the Foton Tunland V7 the bold premium bakkie Namibia has been waiting for? Full tech and hybrid test drive.",
    description: "Road test examining the 48V mild-hybrid diesel powertrain, ZF 8-speed automatic gearbox, ultra-wide luxury cabin, multi-link suspension, and real-world fuel economy in Windhoek.",
    category: "Performance Bakkies",
    coverImage: "https://i.ytimg.com/vi/g0GRY5IT4bo/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/g0GRY5IT4bo",
    youtubeId: "g0GRY5IT4bo",
    rating: 9.3,
    readTime: "8 min watch",
    author: "Patrick Ileka",
    date: "July 2026"
  },
  {
    id: "rev-tunland-v9",
    title: "Is This Bakkie BETTER Than a HiLux?? | 2026 Foton Tunland V9 Review",
    subtitle: "Loaded with 2.0L mild-hybrid diesel, 450Nm, and 8-speed automatic.",
    summary: "Nobody's talking about this bakkie — and that's a big mistake. Full road test of the American-proportioned Tunland V9.",
    description: "Complete hands-on review of the flagship Foton Tunland V9. Testing BorgWarner 4x4 traction, panoramic glass roof, 450Nm low-end torque, and executive interior amenities for Namibian drivers.",
    category: "Performance Bakkies",
    coverImage: "https://i.ytimg.com/vi/aOwEOuK3PDA/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/aOwEOuK3PDA",
    youtubeId: "aOwEOuK3PDA",
    rating: 9.5,
    readTime: "10 min watch",
    author: "Patrick Ileka",
    date: "June 2026"
  },
  {
    id: "rev-hyundai-h100",
    title: "Hyundai H100 2026 Review | Still the King of Light Commercial Vehicles?",
    subtitle: "Evaluating durability, payload capacity, and operating cost across Namibia.",
    summary: "The Hyundai H100 has earned a reputation as the most dependable workhorse in Namibia. Does it still hold the crown?",
    description: "Commercial fleet road test covering payload handling with 1.3-tonne loads, turning radius in congested industrial zones, simple mechanical maintenance, and total cost of ownership.",
    category: "Performance Bakkies",
    coverImage: "https://i.ytimg.com/vi/MWg9MFzs-i8/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/MWg9MFzs-i8",
    youtubeId: "MWg9MFzs-i8",
    rating: 9.2,
    readTime: "7 min watch",
    author: "Patrick Ileka",
    date: "June 2026"
  },
  {
    id: "rev-bmw-x3-2026",
    title: "2026 BMW X3 xDrive20d Review — Everything You Need To Know Before Buying",
    subtitle: "Is this the ultimate luxury diesel SUV for long-distance Namibian touring?",
    summary: "Patrick Ileka takes the 2026 BMW X3 xDrive20d for a full in-depth review on highway economy, xDrive stability, and comfort.",
    description: "Exploring the 2.0L TwinPower turbodiesel with 48V mild hybrid assistance. Real-world fuel range exceeding 1,100 km per tank, BMW Live Cockpit Plus, acoustic comfort at 120 km/h, and high-speed gravel stability.",
    category: "4x4 & Offroad",
    coverImage: "https://i.ytimg.com/vi/ImlQHA-4DlE/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/ImlQHA-4DlE",
    youtubeId: "ImlQHA-4DlE",
    rating: 9.6,
    readTime: "10 min watch",
    author: "Patrick Ileka",
    date: "June 2026"
  },
  {
    id: "rev-chery-tiggo8-2026",
    title: "2026 Chery Tiggo 8 Review | Price, Specs, Interior & Features Explained",
    subtitle: "Deep dive into one of the most exciting 7-seater family SUVs of the year.",
    summary: "Covering everything from the stunning interior quality to turbo performance and pricing in Namibia.",
    description: "Detailed buyer's guide for the 2026 Chery Tiggo 8 Pro. 1.6 TGDI engine acceleration test, 7-seater space flexibility, Sony sound system test, ADAS safety features, and dealership warranty package in Windhoek.",
    category: "4x4 & Offroad",
    coverImage: "https://i.ytimg.com/vi/fXYtewUObaU/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/fXYtewUObaU",
    youtubeId: "fXYtewUObaU",
    rating: 9.4,
    readTime: "8 min watch",
    author: "Patrick Ileka",
    date: "May 2026"
  },
  {
    id: "rev-omoda-c5-2026",
    title: "2026 Omoda C5: Every Spec, Every Cost — Is It Actually a Good Option In 2026?",
    subtitle: "Breaking down the complete cost of ownership — sticker price, fuel, insurance & parts.",
    summary: "Not just a visual test — we break down every single dollar it costs you to own and drive the Omoda C5 in Namibia.",
    description: "Financial and road test evaluation of the Omoda C5. Examining turbo CVT powertrain response, futurist cockpit design, monthly finance payments, warranty coverage, and long-term resale predictions in Southern Africa.",
    category: "4x4 & Offroad",
    coverImage: "https://i.ytimg.com/vi/SLT4m1s6N-k/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/SLT4m1s6N-k",
    youtubeId: "SLT4m1s6N-k",
    rating: 9.4,
    readTime: "9 min watch",
    author: "Patrick Ileka",
    date: "May 2026"
  },
  {
    id: "rev-mahindra-3xo-2025",
    title: "Is the 2025 Mahindra XUV 3XO Worth It? Review + Costs Explained",
    subtitle: "Full test drive and ownership deep dive — no fluff, just facts.",
    summary: "We take the Mahindra 3XO for a comprehensive test drive examining performance, daily driving comfort, and running costs.",
    description: "Road test of the Mahindra XUV 3XO AX7L with 1.2L turbo direct injection and 6-speed automatic. Harman Kardon audio test, panoramic sunroof, Level 2 ADAS driver assist on Namibian roads, and monthly ownership budget.",
    category: "4x4 & Offroad",
    coverImage: "https://i.ytimg.com/vi/DrMNjqK2akc/hqdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/DrMNjqK2akc",
    youtubeId: "DrMNjqK2akc",
    rating: 9.3,
    readTime: "8 min watch",
    author: "Patrick Ileka",
    date: "May 2026"
  }
];

export const MOCK_NEWS: LSReview[] = [
  {
    id: "news-1",
    title: "L.S Performance Celebrates 1 Year of Automotive Journalism in Namibia",
    category: "Industry News",
    date: "August 2026",
    image: "https://i.ytimg.com/vi/UnytYXbDsqM/hqdefault.jpg",
    summary: "Chief Editor Patrick Ileka reflects on 1 year of independent telemetry road tests and new car reviews across Namibia.",
    author: "Patrick Ileka"
  },
  {
    id: "news-2",
    title: "Namibian New Vehicle Market: Compact Turbo SUVs & Double Cabs Lead 2026 Growth",
    category: "Market Report",
    date: "August 2026",
    image: "https://i.ytimg.com/vi/1dLShceeYCQ/hqdefault.jpg",
    summary: "Registration analysis reveals surge in demand for certified hybrid commercial bakkies and compact premium crossovers in Windhoek.",
    author: "Patrick Ileka"
  }
];
