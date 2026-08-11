// src/lib/data.ts
// Data fetching utilities wrapping Supabase queries

import { supabase } from "./supabase";
import { MOCK_VEHICLES } from "@/data/vehicles";
import { MOCK_REVIEWS } from "@/data/reviews";
import { MOCK_MANUFACTURERS } from "@/data/manufacturers";

function normalizeVehicle(v: any) {
  return {
    ...v,
    id: v.id,
    title: v.title || `${v.year} ${v.make} ${v.model}`,
    price: Number(v.price_nad ?? v.price ?? 895000),
    marketPrice: Number(v.market_price_nad ?? v.marketPrice ?? 940000),
    make: v.make || "Toyota",
    model: v.model || "Hilux",
    year: Number(v.year || 2024),
    mileage: Number(v.mileage_km ?? v.mileage ?? 12500),
    location: v.location_city || v.location || "Windhoek",
    dealership: v.dealership || "Indongo Toyota Windhoek",
    fuelType: v.fuel_type || v.fuelType || "Diesel",
    transmission: v.gearbox || v.transmission || "Automatic",
    bodyType: v.body_type || v.bodyType || "Bakkie",
    horsepower: Number(v.power_hp ?? v.horsepower ?? 220),
    color: v.color || "Black",
    vin: v.vin || "AHTCB3CD509123456",
    conditionBadge: v.condition_tier || v.conditionBadge || "Platinum",
    sellerType: v.seller_type || v.sellerType || "Certified Dealer",
    listingCategory: v.listingCategory || "used",
    heroImage: v.hero_image || v.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
    images: Array.isArray(v.images) && v.images.length > 0 ? v.images : [v.hero_image || v.heroImage || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"],
    featured: v.featured ?? true,
    dealScore: Number(v.deal_score ?? v.dealScore ?? 9.4),
    serviceHistory: v.serviceHistory || "Full Agent Service History",
    owners: v.owners || 1,
    inspectionScore: v.inspectionScore || 95,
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
  try {
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.warn("Supabase vehicles fetch note:", error.message);
    }
    if (!data || !Array.isArray(data) || data.length === 0) {
      return (Array.isArray(MOCK_VEHICLES) ? MOCK_VEHICLES : []).map(normalizeVehicle);
    }
    return data.map(normalizeVehicle);
  } catch (err) {
    console.warn("Supabase connection fallback to mock inventory:", err);
    return (Array.isArray(MOCK_VEHICLES) ? MOCK_VEHICLES : []).map(normalizeVehicle);
  }
}

export async function getVehicleById(id: string) {
  try {
    const { data, error } = await supabase.from("vehicles").select("*").eq("id", id).maybeSingle();
    if (error) {
      console.warn(`Supabase getVehicleById(${id}) note:`, error.message);
    }
    if (!data) {
      const found = (Array.isArray(MOCK_VEHICLES) ? MOCK_VEHICLES : []).find((v) => v.id === id) || (MOCK_VEHICLES && MOCK_VEHICLES[0]);
      return found ? normalizeVehicle(found) : null;
    }
    return normalizeVehicle(data);
  } catch (err) {
    console.warn(`Supabase getVehicleById(${id}) error:`, err);
    const found = (Array.isArray(MOCK_VEHICLES) ? MOCK_VEHICLES : []).find((v) => v.id === id) || (MOCK_VEHICLES && MOCK_VEHICLES[0]);
    return found ? normalizeVehicle(found) : null;
  }
}

export async function getDealers() {
  try {
    const { data, error } = await supabase.from("dealers").select("*").order("company_name");
    if (error || !data || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getDealerBySlug(slug: string) {
  try {
    const { data, error } = await supabase.from("dealers").select("*").eq("slug", slug).single();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

export async function getReviews() {
  try {
    const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (error || !data || !Array.isArray(data) || data.length === 0) return MOCK_REVIEWS;
    return data;
  } catch {
    return MOCK_REVIEWS;
  }
}

export async function getReviewById(id: string) {
  try {
    const { data, error } = await supabase.from("reviews").select("*").eq("id", id).single();
    if (error || !data) return (Array.isArray(MOCK_REVIEWS) ? MOCK_REVIEWS : []).find((r) => r.id === id) || MOCK_REVIEWS[0];
    return data;
  } catch {
    return (Array.isArray(MOCK_REVIEWS) ? MOCK_REVIEWS : []).find((r) => r.id === id) || MOCK_REVIEWS[0];
  }
}

export async function getInspections() {
  try {
    const { data, error } = await supabase.from("inspections").select("*");
    if (error || !data || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getLeads() {
  try {
    const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    if (error || !data || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}
