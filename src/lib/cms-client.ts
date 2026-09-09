/**
 * CMS API Client — src/lib/cms-client.ts
 * 
 * All CMS write operations go through /api/cms/* server routes which
 * use the Supabase service-role key. This bypasses client-side RLS 
 * entirely, making every CMS operation reliable regardless of browser 
 * session state.
 */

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
  list: (search?: string, status?: string) =>
    apiCall<any[]>("/api/cms/vehicles", "GET", undefined, {
      ...(search ? { search } : {}),
      ...(status ? { status } : {}),
    }),

  create: (vehicle: Record<string, any>) =>
    apiCall<any>("/api/cms/vehicles", "POST", vehicle),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/vehicles", "PUT", { id, ...fields }),

  delete: (id: string) =>
    apiCall<any>("/api/cms/vehicles", "DELETE", undefined, { id }),

  toggleFeatured: (id: string, featured: boolean) =>
    apiCall<any>("/api/cms/vehicles", "PUT", { id, featured }),

  toggleSold: (id: string, sold: boolean) =>
    apiCall<any>("/api/cms/vehicles", "PUT", {
      id,
      sold,
      status: sold ? "sold" : "published",
    }),
};

// ─── Leads ────────────────────────────────────────────────────────────────────
export const cmsLeads = {
  list: () => apiCall<any[]>("/api/cms/leads", "GET"),

  updateStatus: (id: string, status: string) =>
    apiCall<any>("/api/cms/leads", "PATCH", { id, status }),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/leads", "PATCH", { id, ...fields }),

  delete: (id: string) =>
    apiCall<any>("/api/cms/leads", "DELETE", undefined, { id }),
};

// ─── Bookings ─────────────────────────────────────────────────────────────────
export const cmsBookings = {
  list: () => apiCall<any[]>("/api/cms/bookings", "GET"),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/bookings", "PATCH", { id, ...fields }),

  delete: (id: string) =>
    apiCall<any>("/api/cms/bookings", "DELETE", undefined, { id }),
};

// ─── Sell Submissions ─────────────────────────────────────────────────────────
export const cmsSellSubmissions = {
  list: () => apiCall<any[]>("/api/cms/sell-submissions", "GET"),

  updateStatus: (id: string, status: string) =>
    apiCall<any>("/api/cms/sell-submissions", "PATCH", { id, status }),

  /** Atomically promotes a sell submission to a live marketplace vehicle */
  promote: (submissionId: string, vehicle: Record<string, any>) =>
    apiCall<{ vehicleId: string }>("/api/cms/sell-submissions", "POST", {
      submissionId,
      vehicle,
    }),

  delete: (id: string) =>
    apiCall<any>("/api/cms/sell-submissions", "DELETE", undefined, { id }),
};

// ─── Dealers ──────────────────────────────────────────────────────────────────
export const cmsDealers = {
  list: () => apiCall<any[]>("/api/cms/dealers", "GET"),

  create: (dealer: Record<string, any>) =>
    apiCall<any>("/api/cms/dealers", "POST", dealer),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/dealers", "PUT", { id, ...fields }),

  delete: (id: string) =>
    apiCall<any>("/api/cms/dealers", "DELETE", undefined, { id }),
};

// ─── Inspections ──────────────────────────────────────────────────────────────
export const cmsInspections = {
  list: () => apiCall<any[]>("/api/cms/inspections", "GET"),

  create: (inspection: Record<string, any>) =>
    apiCall<any>("/api/cms/inspections", "POST", inspection),

  update: (id: string, fields: Record<string, any>) =>
    apiCall<any>("/api/cms/inspections", "PUT", { id, ...fields }),

  delete: (id: string) =>
    apiCall<any>("/api/cms/inspections", "DELETE", undefined, { id }),
};
