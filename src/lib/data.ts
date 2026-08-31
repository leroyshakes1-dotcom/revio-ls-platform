// src/lib/data.ts
// Data fetching utilities wrapping Supabase queries with local resilience fallbacks

import { supabase } from "./supabase";
import { MOCK_VEHICLES } from "@/data/vehicles";
import { MOCK_REVIEWS } from "@/data/reviews";
import { MOCK_MANUFACTURERS } from "@/data/manufacturers";

function normalizeVehicle(v: any) {
  // BUG-019 fix: Use neutral generic fallbacks instead of brand-specific ones (was "Toyota Hilux")
  return {
    ...v,
    id: v.id,
    title: v.title || `${v.year || new Date().getFullYear()} ${v.make || "Vehicle"} ${v.model || ""}`.trim(),
    price: Number(v.price_nad ?? v.price ?? 0),
    marketPrice: Number(v.market_price_nad ?? v.marketPrice ?? 0),
    make: v.make || "Unknown",
    model: v.model || "",
    year: Number(v.year || new Date().getFullYear()),
    mileage: Number(v.mileage_km ?? v.mileage ?? 0),
    location: v.location_city || v.location || "Windhoek",
    dealership: v.dealership || "Revio Automotive",
    fuelType: v.fuel_type || v.fuelType || "Petrol",
    transmission: v.gearbox || v.transmission || "Automatic",
    bodyType: v.body_type || v.bodyType || "Sedan",
    horsepower: Number(v.power_hp ?? v.horsepower ?? 0),
    color: v.color || "",
    vin: v.vin || "",
    conditionBadge: v.condition_tier || v.conditionBadge || "Silver",
    sellerType: v.seller_type || v.sellerType || "Dealer",
    listingCategory: v.listingCategory || v.listing_type || "used",
    heroImage: v.hero_image || v.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    images: Array.isArray(v.images) && v.images.length > 0 ? v.images : [v.hero_image || v.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"],
    featured: v.featured ?? false,
    dealScore: Number(v.deal_score ?? v.dealScore ?? 0),
    serviceHistory: v.serviceHistory || v.service_history || "",
    owners: v.owners || 1,
    inspectionScore: Number(v.inspection_score ?? v.inspectionScore ?? 0),
    specs: v.specs || { fuelConsumption: v.fuel_consumption || "" },
  };
}

export async function getManufacturers() {
  try {
    const { data, error } = await supabase.from("manufacturers").select("*");
    if (error || !data || !Array.isArray(data) || data.length === 0) return MOCK_MANUFACTURERS;
    return data;
  } catch {
    return MOCK_MANUFACTURERS;
  }
}

export async function getVehicles() {
  let dbVehicles: any[] = [];
  let dbLoaded = false;
  try {
    const { data } = await supabase
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });
    if (data && Array.isArray(data) && data.length > 0) {
      dbVehicles = data;
      dbLoaded = true;
    }
  } catch (err) {
    console.warn("Supabase vehicles query error:", err);
  }

  let localVehicles: any[] = [];
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("revio_custom_vehicles");
      if (stored) localVehicles = JSON.parse(stored);
    } catch {}
  }

  // BUG-005 fix: When DB is available and returned vehicles, do NOT append MOCK_VEHICLES.
  // Mixing mock data with real DB data caused deleted vehicles to "reappear" from the mock catalog.
  // Only use mock data as a full fallback when DB is completely unavailable.
  let combined: any[];
  if (dbLoaded) {
    // DB is live: use DB vehicles + localStorage additions only (no mock pollution)
    // LocalStorage additions are vehicles created via CMS not yet synced, so they come first
    combined = [...localVehicles, ...dbVehicles];
  } else {
    // DB unavailable: fall back to localStorage + mock catalog for resilience
    combined = [...localVehicles, ...MOCK_VEHICLES];
  }

  const unique = combined.filter((v, idx, self) => idx === self.findIndex((t) => t.id === v.id));
  return unique.map(normalizeVehicle);
}

export async function getVehicleById(id: string) {
  const all = await getVehicles();
  return all.find((v) => v.id === id) || null;
}

export async function getDealers() {
  let dbDealers: any[] = [];
  try {
    const { data } = await supabase.from("dealers").select("*").order("company_name");
    if (data && Array.isArray(data)) dbDealers = data;
  } catch {}

  let localDealers: any[] = [];
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("revio_custom_dealers");
      if (stored) localDealers = JSON.parse(stored);
    } catch {}
  }

  const merged = [...localDealers, ...dbDealers];
  const unique = merged.filter((d, idx, self) => idx === self.findIndex((t) => (t.slug || t.id) === (d.slug || d.id)));
  return unique;
}

export async function getDealerBySlug(slug: string) {
  const dealers = await getDealers();
  return dealers.find((d) => d.slug === slug || d.id === slug) || null;
}

export async function getReviews() {
  let dbReviews: any[] = [];
  try {
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (data && Array.isArray(data) && data.length > 0) dbReviews = data;
  } catch {}

  let ytVideos: any[] = [];
  if (typeof window !== "undefined") {
    try {
      const res = await fetch('/api/youtube');
      if (res.ok) {
        const json = await res.json();
        if (json.videos && json.videos.length > 0) {
          ytVideos = json.videos.map((v: any) => ({
            id: v.id,
            title: v.title,
            subtitle: `Authentic road test and telemetry analysis by Patrick Ileka.`,
            summary: v.description || "In-depth road test and performance evaluation by L.S Performance.",
            description: v.description || "Authentic YouTube road test by Patrick Ileka on Namibian terrain.",
            category: v.category || "Performance Reviews",
            coverImage: v.thumbnail || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
            videoUrl: v.videoUrl || `https://www.youtube.com/embed/${v.id}`,
            youtubeId: v.id,
            rating: 9.6,
            readTime: "8 min watch",
            author: "Patrick Ileka",
            date: v.publishedAt || "2026",
            youtube_video_id: v.id
          }));
        }
      }
    } catch {}
  }

  let localReviews: any[] = [];
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("revio_custom_reviews");
      if (stored) localReviews = JSON.parse(stored);
    } catch {}
  }

  const base = ytVideos.length > 0 ? ytVideos : (dbReviews.length > 0 ? dbReviews : MOCK_REVIEWS);
  const merged = [...localReviews, ...base, ...MOCK_REVIEWS];
  const unique = merged.filter((r, idx, self) => idx === self.findIndex((t) => t.id === r.id || (t.youtubeId && t.youtubeId === r.youtubeId)));
  return unique.map((r) => ({
    ...r,
    author: r.author || "Patrick Ileka"
  }));
}

export async function getReviewById(id: string) {
  const reviews = await getReviews();
  const match = reviews.find((r) => r.id === id || r.youtubeId === id || r.youtube_video_id === id);
  if (match) return match;
  
  // If id is a raw YouTube ID (e.g. 11 characters)
  if (id && id.length >= 8 && !id.startsWith("rev-")) {
    return {
      id,
      title: "L.S Performance Road Test & Analysis",
      subtitle: "Authentic YouTube road test and telemetry analysis by Patrick Ileka.",
      summary: "In-depth road test and performance evaluation by L.S Performance.",
      description: "Authentic YouTube road test by Patrick Ileka on Namibian terrain.",
      category: "Performance Reviews",
      coverImage: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      videoUrl: `https://www.youtube.com/embed/${id}`,
      youtubeId: id,
      rating: 9.6,
      readTime: "8 min watch",
      author: "Patrick Ileka",
      date: "2026",
      youtube_video_id: id
    };
  }
  
  return reviews[0] || MOCK_REVIEWS[0];
}

import { SAMPLE_INSPECTIONS } from "@/data/inspections";

export async function getInspections() {
  let dbInspections: any[] = [];
  try {
    const { data } = await supabase.from("inspections").select("*");
    if (data && Array.isArray(data)) dbInspections = data;
  } catch {}

  const sampleList = Object.entries(SAMPLE_INSPECTIONS).map(([vId, s]) => ({
    id: s.id,
    vehicle_id: s.vehicleId || vId,
    inspector_name: s.inspectorName || "Herman van Zyl (Revio Master Inspector #04)",
    overall_score: s.overallScore || 96,
    exterior_score: 96,
    interior_score: 95,
    mechanical_score: 97,
    paint_thickness_avg: 112,
    diagnostic_codes: "OBD-II Clean — Zero Fault Codes",
    notes: "Vehicle passed all 150-Point Diagnostic Checks.",
    status: "completed",
    created_at: new Date().toISOString()
  }));

  const combined = [...dbInspections, ...sampleList];
  return combined.filter((i, idx, self) => idx === self.findIndex((t) => t.vehicle_id === i.vehicle_id));
}

export async function getLeads() {
  try {
    const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    if (data && Array.isArray(data)) return data;
    return [];
  } catch {
    return [];
  }
}
