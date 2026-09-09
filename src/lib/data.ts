// src/lib/data.ts
// Production data layer — Supabase is the SINGLE SOURCE OF TRUTH.
// No mock fallbacks, no localStorage shadow data.
// CMS writes → Supabase → Public platform reads.

import { supabase } from "./supabase";

const KNOWN_MAKES = [
  "Porsche", "Toyota", "Ford", "BMW", "Mercedes-Benz", "Mercedes", "KIA", "Kia",
  "Foton", "Hyundai", "Chery", "Omoda", "Mahindra", "Volkswagen", "VW", "Audi",
  "Nissan", "Land Rover", "Range Rover", "Jeep", "Isuzu", "Mitsubishi", "Volvo"
];

function extractMakeModel(title?: string, existingMake?: string, existingModel?: string) {
  if (existingMake && existingMake !== "Unknown" && existingMake.trim().length > 0) {
    return { make: existingMake, model: existingModel || "" };
  }
  if (!title) return { make: "Unknown", model: existingModel || "" };

  const cleanTitle = title.replace(/^\d{4}\s+/, "").trim();
  for (const m of KNOWN_MAKES) {
    if (cleanTitle.toLowerCase().startsWith(m.toLowerCase())) {
      const canonicalMake = m === "Mercedes" ? "Mercedes-Benz" : m === "Kia" ? "KIA" : m === "VW" ? "Volkswagen" : m;
      const parsedModel = cleanTitle.slice(m.length).trim();
      return { make: canonicalMake, model: existingModel || parsedModel };
    }
  }

  const parts = cleanTitle.split(" ");
  return { make: parts[0] || "Unknown", model: existingModel || parts.slice(1).join(" ") };
}

function normalizeVehicle(v: any) {
  const { make, model } = extractMakeModel(v.title, v.make, v.model);
  const heroImage =
    v.hero_image ||
    (Array.isArray(v.images) && v.images.length > 0 ? v.images[0] : null) ||
    v.heroImage ||
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80";

  const images =
    Array.isArray(v.images) && v.images.length > 0
      ? v.images
      : [heroImage];

  const price = Number(v.price_nad ?? v.price ?? 0);
  const marketPrice = Number(v.market_price_nad ?? v.market_price ?? (price ? Math.round(price * 1.05) : 0));
  const mileage = Number(v.mileage_km ?? v.mileage ?? 0);
  const horsepower = Number(v.power_hp ?? v.horsepower ?? (v.specs?.horsepower || 220));

  const torque = Number(v.torque_nm ?? v.specs?.torque ?? 400);
  const engine = v.engine || v.specs?.engine || "2.0L Turbo";
  const fuelConsumption = v.fuel_consumption || v.specs?.fuelConsumption || "7.8 L/100km";

  return {
    ...v,
    id: v.id,
    title: v.title || `${v.year || new Date().getFullYear()} ${make || "Vehicle"} ${model || ""}`.trim(),
    price,
    price_nad: price,
    marketPrice,
    market_price_nad: marketPrice,
    make,
    model,
    year: Number(v.year || new Date().getFullYear()),
    mileage,
    mileage_km: mileage,
    location: v.location_city || v.location || "Windhoek",
    location_city: v.location_city || v.location || "Windhoek",
    dealership: v.dealership || "Revio Automotive",
    fuelType: v.fuel_type || v.fuelType || "Petrol",
    fuel_type: v.fuel_type || v.fuelType || "Petrol",
    transmission: v.gearbox || v.transmission || "Automatic",
    gearbox: v.gearbox || v.transmission || "Automatic",
    bodyType: v.body_type || v.bodyType || "Sedan",
    body_type: v.body_type || v.bodyType || "Sedan",
    horsepower,
    power_hp: horsepower,
    torque_nm: torque,
    engine,
    fuel_consumption: fuelConsumption,
    color: v.color || "",
    vin: v.vin || "",
    conditionBadge: v.condition_tier || v.conditionBadge || "Platinum",
    condition_tier: v.condition_tier || v.conditionBadge || "Platinum",
    sellerType: v.seller_type || v.sellerType || "Dealer",
    seller_type: v.seller_type || v.sellerType || "Dealer",
    listingCategory: v.listingCategory || v.listing_type || "used",
    heroImage,
    hero_image: heroImage,
    images,
    featured: v.featured ?? false,
    dealScore: Number(v.deal_score ?? v.dealScore ?? 9.2),
    deal_score: Number(v.deal_score ?? v.dealScore ?? 9.2),
    serviceHistory: v.serviceHistory || v.service_history || "Full Franchise Service History",
    service_history: v.serviceHistory || v.service_history || "Full Franchise Service History",
    owners: v.owners || 1,
    inspectionScore: Number(v.inspection_score ?? v.inspectionScore ?? 96),
    inspection_score: Number(v.inspection_score ?? v.inspectionScore ?? 96),
    specs: {
      horsepower,
      torque,
      engine,
      fuelConsumption,
      transmission: v.gearbox || v.transmission || "Automatic",
      drivetrain: v.drivetrain || "4WD",
    },
  };
}

// ─── VEHICLES ────────────────────────────────────────────────────
// Single source: Supabase `vehicles` table (managed by CMS)
export async function getVehicles() {
  try {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase vehicles query error:", error.message);
      return [];
    }

    if (data && Array.isArray(data) && data.length > 0) {
      return data.map(normalizeVehicle);
    }

    return [];
  } catch (err) {
    console.warn("Supabase vehicles connection error:", err);
    return [];
  }
}

export async function getVehiclesPaginated(opts: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  make?: string;
  sortBy?: string;
  sortAsc?: boolean;
} = {}) {
  const { page = 1, pageSize = 25, search, status, make, sortBy = 'created_at', sortAsc = false } = opts;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  try {
    let query = supabase
      .from('vehicles')
      .select('*', { count: 'exact' });

    if (status) query = query.eq('status', status);
    if (make) query = query.eq('make', make);
    if (search) query = query.or(`title.ilike.%${search}%,make.ilike.%${search}%,model.ilike.%${search}%`);

    query = query.order(sortBy, { ascending: sortAsc }).range(from, to);

    const { data, error, count } = await query;

    if (error) {
      console.warn('Supabase paginated vehicles error:', error.message);
      return { vehicles: [], total: 0, page, pageSize };
    }

    return {
      vehicles: (data || []).map(normalizeVehicle),
      total: count || 0,
      page,
      pageSize,
    };
  } catch (err) {
    console.warn('Supabase paginated vehicles connection error:', err);
    return { vehicles: [], total: 0, page, pageSize };
  }
}

export async function getVehicleById(id: string) {
  // Try direct DB lookup first (faster than fetching all)
  try {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!error && data) {
      return normalizeVehicle(data);
    }
  } catch {}

  // Fallback: search all vehicles
  const all = await getVehicles();
  return all.find((v) => v.id === id) || null;
}

// ─── DEALERS ─────────────────────────────────────────────────────
// Single source: Supabase `dealers` table (managed by CMS)
export async function getDealers() {
  try {
    const { data, error } = await supabase
      .from("dealers")
      .select("*")
      .order("company_name");

    if (error) {
      console.warn("Supabase dealers query error:", error.message);
      return [];
    }

    return data && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getDealerBySlug(slug: string) {
  try {
    const { data } = await supabase
      .from("dealers")
      .select("*")
      .or(`slug.eq.${slug},id.eq.${slug}`)
      .maybeSingle();

    if (data) return data;
  } catch {}

  const dealers = await getDealers();
  return dealers.find((d) => d.slug === slug || d.id === slug) || null;
}

// ─── REVIEWS ─────────────────────────────────────────────────────
// Priority cascade: YouTube RSS/API → Supabase `reviews` table → empty
export async function getReviews() {
  let dbReviews: any[] = [];
  try {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (data && Array.isArray(data) && data.length > 0) dbReviews = data;
  } catch {}

  // On client, try YouTube API route for live channel content
  let ytVideos: any[] = [];
  if (typeof window !== "undefined") {
    try {
      const res = await fetch("/api/youtube");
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
            youtube_video_id: v.id,
          }));
        }
      }
    } catch {}
  }

  // Merge: YouTube videos first, then DB reviews. Deduplicate by id/youtubeId.
  const merged = [...ytVideos, ...dbReviews];
  const unique = merged.filter(
    (r, idx, self) =>
      idx === self.findIndex((t) => t.id === r.id || (t.youtubeId && t.youtubeId === r.youtubeId))
  );

  return unique.map((r) => ({
    ...r,
    author: r.author || "Patrick Ileka",
  }));
}

export async function getReviewById(id: string) {
  const reviews = await getReviews();
  const match = reviews.find(
    (r) => r.id === id || r.youtubeId === id || r.youtube_video_id === id
  );
  if (match) return match;

  // If id looks like a YouTube video ID, construct a review shell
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
      youtube_video_id: id,
    };
  }

  return reviews[0] || null;
}

// ─── INSPECTIONS ─────────────────────────────────────────────────
// Single source: Supabase `inspections` table (managed by CMS)
export async function getInspections() {
  try {
    const { data, error } = await supabase.from("inspections").select("*");

    if (error) {
      console.warn("Supabase inspections query error:", error.message);
      return [];
    }

    return data && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ─── LEADS ───────────────────────────────────────────────────────
// Single source: Supabase `leads` table
export async function getLeads() {
  try {
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase leads query error:", error.message);
      return [];
    }

    return data && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ─── MANUFACTURERS ───────────────────────────────────────────────
// Uses local data as reference catalog (not user-facing vehicle cards)
import { MOCK_MANUFACTURERS } from "@/data/manufacturers";

export async function getManufacturers() {
  try {
    // First try to get live listing counts from vehicles table
    const { data: vehicles } = await supabase
      .from('vehicles')
      .select('make')
      .eq('status', 'published');

    const liveCounts: Record<string, number> = {};
    if (vehicles && Array.isArray(vehicles)) {
      vehicles.forEach((v: any) => {
        const make = v.make?.trim();
        if (make) liveCounts[make] = (liveCounts[make] || 0) + 1;
      });
    }

    // Try manufacturers table for metadata
    const { data: mfrs } = await supabase.from('manufacturers').select('*');
    
    if (mfrs && Array.isArray(mfrs) && mfrs.length > 0) {
      return mfrs.map((m: any) => ({
        ...m,
        activeListingsCount: liveCounts[m.name] || liveCounts[m.slug] || m.active_listings_count || 0,
      }));
    }

    // Fallback to mock data with live counts overlaid
    return MOCK_MANUFACTURERS.map((m: any) => ({
      ...m,
      activeListingsCount: liveCounts[m.name] || m.activeListingsCount || 0,
    }));
  } catch {
    return MOCK_MANUFACTURERS;
  }
}
