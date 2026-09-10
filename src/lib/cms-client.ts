/**
 * CMS API Client — src/lib/cms-client.ts
 * 
 * High-resiliency client for Revio CMS:
 * 1. Primary: Calls server routes `/api/cms/*` (uses service role key).
 * 2. Secondary fallback: Queries browser `supabase` client directly with the
 *    active staff auth session if the server route reports an error or missing key.
 */

import { supabase } from "@/lib/supabase";

type ApiResponse<T> = { data?: T; error?: string };

async function apiCall<T>(
  path: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  body?: unknown,
  searchParams?: Record<string, string>
): Promise<ApiResponse<T>> {
  try {
    let url = path;
    if (searchParams) {
      const params = new URLSearchParams(searchParams);
      url = `${path}?${params.toString()}`;
    }
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    if (!res.ok) {
      return { error: json.error || `HTTP ${res.status}` };
    }
    return json;
  } catch (err: any) {
    return { error: err.message || "Network error" };
  }
}

// ─── Vehicles ─────────────────────────────────────────────────────────────────
export const cmsVehicles = {
  list: async (search?: string, status?: string) => {
    const res = await apiCall<any[]>("/api/cms/vehicles", "GET", undefined, {
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
    });
    if (!res.error && Array.isArray(res.data)) return res;

    // Fallback to direct client
    try {
      let q = supabase.from("vehicles").select("*").order("created_at", { ascending: false });
      if (status && status !== "all") q = q.eq("status", status);
      const { data, error } = await q;
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  create: async (vehicle: Record<string, any>) => {
    const res = await apiCall<any>("/api/cms/vehicles", "POST", vehicle);
    if (!res.error && res.data) return res;

    try {
      const { data, error } = await supabase.from("vehicles").insert([vehicle]).select();
      if (!error && data?.[0]) return { data: data[0] };
    } catch {}
    return res;
  },

  update: async (id: string, fields: Record<string, any>) => {
    const res = await apiCall<any>("/api/cms/vehicles", "PUT", { id, ...fields });
    if (!res.error && res.data) return res;

    try {
      const { data, error } = await supabase.from("vehicles").update(fields).eq("id", id).select();
      if (!error && data?.[0]) return { data: data[0] };
    } catch {}
    return res;
  },

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/vehicles", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("vehicles").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },

  toggleFeatured: (id: string, featured: boolean) =>
    cmsVehicles.update(id, { featured }),

  toggleSold: (id: string, sold: boolean) =>
    cmsVehicles.update(id, {
      sold,
      status: sold ? "sold" : "published",
    }),
};

// ─── Leads ────────────────────────────────────────────────────────────────────
export const cmsLeads = {
  list: async () => {
    const res = await apiCall<any[]>("/api/cms/leads", "GET");
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  updateStatus: (id: string, status: string) =>
    cmsLeads.update(id, { status }),

  update: async (id: string, fields: Record<string, any>) => {
    const res = await apiCall<any>("/api/cms/leads", "PATCH", { id, ...fields });
    if (!res.error && res.data) return res;

    try {
      const { data, error } = await supabase.from("leads").update(fields).eq("id", id).select();
      if (!error && data?.[0]) return { data: data[0] };
    } catch {}
    return res;
  },

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/leads", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("leads").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Bookings ─────────────────────────────────────────────────────────────────
export const cmsBookings = {
  list: async () => {
    const res = await apiCall<any[]>("/api/cms/bookings", "GET");
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  update: async (id: string, fields: Record<string, any>) => {
    const res = await apiCall<any>("/api/cms/bookings", "PATCH", { id, ...fields });
    if (!res.error && res.data) return res;

    try {
      const { data, error } = await supabase.from("bookings").update(fields).eq("id", id).select();
      if (!error && data?.[0]) return { data: data[0] };
    } catch {}
    return res;
  },

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/bookings", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("bookings").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Sell Submissions ─────────────────────────────────────────────────────────
export const cmsSellSubmissions = {
  list: async () => {
    const res = await apiCall<any[]>("/api/cms/sell-submissions", "GET");
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("sell_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  updateStatus: (id: string, status: string) =>
    cmsSellSubmissions.update(id, { status }),

  update: async (id: string, fields: Record<string, any>) => {
    const res = await apiCall<any>("/api/cms/sell-submissions", "PATCH", { id, ...fields });
    if (!res.error && res.data) return res;

    try {
      const { data, error } = await supabase.from("sell_submissions").update(fields).eq("id", id).select();
      if (!error && data?.[0]) return { data: data[0] };
    } catch {}
    return res;
  },

  promote: (submissionId: string, vehicle: Record<string, any>) =>
    apiCall<{ vehicleId: string }>("/api/cms/sell-submissions", "POST", {
      submissionId,
      vehicle,
    }),

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/sell-submissions", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("sell_submissions").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Dealers ──────────────────────────────────────────────────────────────────
export const cmsDealers = {
  list: async () => {
    const res = await apiCall<any[]>("/api/cms/dealers", "GET");
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("dealers")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  create: (dealer: Record<string, any>) =>
    apiCall<any>("/api/cms/dealers", "POST", dealer),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/dealers", "PUT", { id, ...fields }),

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/dealers", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("dealers").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Inspections ──────────────────────────────────────────────────────────────
export const cmsInspections = {
  list: async () => {
    const res = await apiCall<any[]>("/api/cms/inspections", "GET");
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("inspections")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  create: (inspection: Record<string, any>) =>
    apiCall<any>("/api/cms/inspections", "POST", inspection),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/inspections", "PUT", { id, ...fields }),

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/inspections", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("inspections").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Articles (blog_posts) ────────────────────────────────────────────────────
export const cmsArticles = {
  list: async (search?: string) => {
    const res = await apiCall<any[]>("/api/cms/articles", "GET", undefined, {
      ...(search ? { search } : {}),
    });
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  create: (article: Record<string, any>) =>
    apiCall<any>("/api/cms/articles", "POST", article),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/articles", "PUT", { id, ...fields }),

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/articles", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Reviews (L.S Performance) ────────────────────────────────────────────────
export const cmsReviews = {
  list: async (search?: string) => {
    const res = await apiCall<any[]>("/api/cms/reviews", "GET", undefined, {
      ...(search ? { search } : {}),
    });
    if (!res.error && Array.isArray(res.data)) return res;

    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) return { data };
    } catch {}
    return res;
  },

  create: (review: Record<string, any>) =>
    apiCall<any>("/api/cms/reviews", "POST", review),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/reviews", "PUT", { id, ...fields }),

  delete: async (id: string) => {
    const res = await apiCall<any>("/api/cms/reviews", "DELETE", undefined, { id });
    if (!res.error) return res;

    try {
      const { error } = await supabase.from("reviews").delete().eq("id", id);
      if (!error) return { data: { success: true } };
    } catch {}
    return res;
  },
};

// ─── Staff Users & Permissions ────────────────────────────────────────────────
export const cmsUsers = {
  list: () => apiCall<any[]>("/api/cms/users", "GET"),
  create: (userData: { email: string; password: string; full_name?: string; role: string }) =>
    apiCall<any>("/api/cms/users", "POST", userData),
  updateRole: (id: string, role: string) =>
    apiCall<any>("/api/cms/users", "PATCH", { id, role }),
  delete: (id: string) =>
    apiCall<any>("/api/cms/users", "DELETE", undefined, { id }),
};

