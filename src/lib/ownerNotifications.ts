// src/lib/ownerNotifications.ts
// Direct Personal Owner Notification Dispatcher for Revio Platform

import { supabase } from "./supabase";

export interface LeadSubmission {
  name: string;
  phone: string;
  email?: string;
  type: "test_drive" | "inspection" | "consultation" | "instant_offer" | "feedback";
  vehicleTitle?: string;
  location?: string;
  notes?: string;
  offerAmount?: number;
}

export async function notifyOwner(submission: LeadSubmission) {
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "Africa/Windhoek" });
  
  const leadPayload = {
    name: submission.name,
    phone: submission.phone,
    email: submission.email || "not-provided@revio.com",
    lead_type: submission.type,
    notes: `[${submission.type.toUpperCase()}] ${submission.vehicleTitle ? `Vehicle: ${submission.vehicleTitle} | ` : ""}${submission.notes || ""}`,
    status: "new",
    source: "website_direct",
    created_at: new Date().toISOString()
  };

  // 1. Save directly to Supabase leads table
  try {
    await supabase.from("leads").insert([leadPayload]);
  } catch (err) {
    console.warn("Supabase lead log warning:", err);
  }

  // 2. Direct console logging for owner inspection
  console.log(`
🚨 [PERSONAL OWNER NOTIFICATION DISPATCH]
-----------------------------------------
TIME: ${timestamp}
TYPE: ${submission.type.toUpperCase()}
NAME: ${submission.name}
PHONE: ${submission.phone}
EMAIL: ${submission.email || "N/A"}
VEHICLE: ${submission.vehicleTitle || "General Inquiry"}
LOCATION: ${submission.location || "Windhoek"}
DETAILS: ${submission.notes || "No extra details"}
-----------------------------------------
`);

  // 3. Webhook dispatch (WhatsApp / Twilio / Email gateway integration point)
  try {
    const webhookUrl = process.env.NEXT_PUBLIC_OWNER_WEBHOOK_URL;
    if (webhookUrl) {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `🚨 *NEW REVIO LEAD*: ${submission.name} (${submission.phone}) requested ${submission.type} for ${submission.vehicleTitle || "general enquiry"}. Notes: ${submission.notes || "None"}`
        })
      });
    }
  } catch (err) {
    // Non-blocking fallback
  }

  return { success: true, timestamp };
}
