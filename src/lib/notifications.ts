// src/lib/notifications.ts
// Reusable Notification Pipeline for Revio Platform

import { supabase } from "./supabase";

export interface NotificationPayload {
  type: "lead" | "booking" | "inquiry" | "valuation";
  customerName: string;
  phone: string;
  email?: string;
  vehicleTitle?: string;
  location?: string;
  notes?: string;
  preferredDate?: string;
}

export async function notifyStaff(payload: NotificationPayload) {
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "Africa/Windhoek" });

  if (payload.type === "booking") {
    // Write to Supabase bookings table
    try {
      await supabase.from("bookings").insert([
        {
          type: "inspection",
          customer_name: payload.customerName,
          phone: payload.phone,
          email: payload.email || "not-provided@revio.com",
          vehicle_title: payload.vehicleTitle || "General Inspection",
          preferred_date: payload.preferredDate || new Date().toISOString().split("T")[0],
          location: payload.location || "Windhoek",
          notes: payload.notes || "Standard 150-Point Inspection Request",
          status: "pending",
        },
      ]);
    } catch (err) {
      console.warn("Supabase booking insert warning:", err);
    }
  } else {
    // Write to Supabase leads table
    try {
      await supabase.from("leads").insert([
        {
          customer_name: payload.customerName,
          phone: payload.phone,
          email: payload.email || "not-provided@revio.com",
          lead_type: payload.type,
          notes: `[${payload.type.toUpperCase()}] ${payload.vehicleTitle ? `Vehicle: ${payload.vehicleTitle} | ` : ""}${payload.notes || ""}`,
          status: "new",
          source: "website_direct",
        },
      ]);
    } catch (err) {
      console.warn("Supabase lead insert warning:", err);
    }
  }

  // Console alert for staff debugging & logging
  console.log(`
🚨 [REVIO STAFF NOTIFICATION DISPATCH]
-----------------------------------------
TIMESTAMP: ${timestamp}
TYPE: ${payload.type.toUpperCase()}
CUSTOMER: ${payload.customerName}
PHONE: ${payload.phone}
EMAIL: ${payload.email || "N/A"}
VEHICLE: ${payload.vehicleTitle || "N/A"}
LOCATION: ${payload.location || "Windhoek"}
NOTES: ${payload.notes || "None"}
-----------------------------------------
`);

  // Webhook dispatch to staff notification channel (e.g., Slack / Resend / WhatsApp Gateway)
  try {
    const webhookUrl = process.env.NEXT_PUBLIC_OWNER_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `🚨 *REVIO ${payload.type.toUpperCase()}*: ${payload.customerName} (${payload.phone}) — ${payload.vehicleTitle || "General Inquiry"}. Notes: ${payload.notes || "None"}`,
        }),
      });
    }
  } catch (err) {
    // Non-blocking fallback
  }

  return { success: true, timestamp };
}
