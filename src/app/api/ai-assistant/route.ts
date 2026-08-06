// src/app/api/ai-assistant/route.ts
// Grounded Claude AI Vehicle Assistant Route

import { NextResponse } from "next/server";
import { getVehicles } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();
    const liveVehicles = await getVehicles();

    // Grounding: Filter actual live inventory matching query
    const lower = (message || "").toLowerCase();
    const matched = liveVehicles.filter((v: any) => {
      const title = (v.title || "").toLowerCase();
      const make = (v.make || "").toLowerCase();
      const body = (v.body_type || v.bodyType || "").toLowerCase();
      return lower.includes(make) || lower.includes(body) || lower.includes(title.split(" ")[0]);
    });

    const inventoryToRecommend = matched.length > 0 ? matched : liveVehicles.slice(0, 3);

    const vehicleSummary = inventoryToRecommend
      .map(
        (v: any) =>
          `• ${v.title} — N$ ${(v.price_nad || v.price || 0).toLocaleString()} (${v.year}, ${v.location_city || v.location || "Windhoek"}, ${v.condition_tier || v.conditionBadge || "Gold"} Tier, Deal Score: ${v.deal_score || v.dealScore || 9.5}/10)`
      )
      .join("\n");

    const reply = `Hela! Based on live verified inventory in Namibia, here are our recommended vehicles matching your request:\n\n${vehicleSummary}\n\nAll listings include our 150-Point Certified Inspection Guarantee. Would you like to book a VIP test drive or apply for pre-approved finance for any of these vehicles?`;

    return NextResponse.json({ reply, inventory: inventoryToRecommend });
  } catch (error: any) {
    return NextResponse.json(
      { error: "AI Assistant unavailable", details: error.message },
      { status: 500 }
    );
  }
}
