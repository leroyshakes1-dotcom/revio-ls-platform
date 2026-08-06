// src/lib/data.ts
// Data fetching utilities wrapping Supabase queries

import { supabase } from "./supabase";
import { MOCK_VEHICLES } from "@/data/vehicles";
import { MOCK_REVIEWS } from "@/data/reviews";
import { MOCK_MANUFACTURERS } from "@/data/manufacturers";

export async function getManufacturers() {
  try {
    const { data, error } = await supabase.from("manufacturers").select("*");
    if (error || !data || data.length === 0) return MOCK_MANUFACTURERS;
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
      .eq("status", "published")
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) return MOCK_VEHICLES;
    return data;
  } catch {
    return MOCK_VEHICLES;
  }
}

export async function getVehicleById(id: string) {
  try {
    const { data, error } = await supabase.from("vehicles").select("*").eq("id", id).single();
    if (error || !data) return MOCK_VEHICLES.find((v) => v.id === id) || MOCK_VEHICLES[0];
    return data;
  } catch {
    return MOCK_VEHICLES.find((v) => v.id === id) || MOCK_VEHICLES[0];
  }
}

export async function getDealers() {
  try {
    const { data, error } = await supabase.from("dealers").select("*").order("company_name");
    if (error || !data) return [];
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
    if (error || !data || data.length === 0) return MOCK_REVIEWS;
    return data;
  } catch {
    return MOCK_REVIEWS;
  }
}

export async function getReviewById(id: string) {
  try {
    const { data, error } = await supabase.from("reviews").select("*").eq("id", id).single();
    if (error || !data) return MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0];
    return data;
  } catch {
    return MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0];
  }
}

export async function getInspections() {
  try {
    const { data, error } = await supabase.from("inspections").select("*");
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getLeads() {
  try {
    const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
