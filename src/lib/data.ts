// src/lib/data.ts
// Data fetching utilities wrapping Supabase queries

import { supabase } from "./supabase";

export async function getManufacturers() {
    const { data, error } = await supabase.from("manufacturers").select("*");
    if (error) throw error;
    return data;
}

export async function getVehicles() {
    const { data, error } = await supabase.from("vehicles").select("*");
    if (error) throw error;
    return data;
}

export async function getVehicleById(id: string) {
    const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .eq("id", id)
        .single();
    if (error) throw error;
    return data;
}

export async function getReviews() {
    const { data, error } = await supabase.from("reviews").select("*");
    if (error) throw error;
    return data;
}

export async function getReviewById(id: string) {
    const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("id", id)
        .single();
    if (error) throw error;
    return data;
}

export async function getInspections() {
    const { data, error } = await supabase.from("inspections").select("*");
    if (error) throw error;
    return data;
}

export async function getLeads() {
    const { data, error } = await supabase.from("leads").select("*").order('created_at', { ascending: false });
    if (error) throw error;
    return data;
}


