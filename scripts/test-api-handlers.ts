// scripts/test-api-handlers.ts
// Direct unit test suite for Next.js App Router API endpoints

import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function runApiTests() {
  console.log("================================================================================");
  console.log("🚀 TESTING ALL APP ROUTER BACKEND API ENDPOINTS");
  console.log("================================================================================\n");

  let passed = 0;
  let failed = 0;

  function report(name: string, ok: boolean, info?: string) {
    if (ok) {
      console.log(`✅ [API] ${name}${info ? ` — ${info}` : ""}`);
      passed++;
    } else {
      console.log(`❌ [API] ${name}${info ? ` — ${info}` : ""}`);
      failed++;
    }
  }

  // 1. GET /api/exchange-rates
  try {
    const { GET: getExchangeRates } = await import("../src/app/api/exchange-rates/route");
    const res = await getExchangeRates();
    const json = await res.json();
    const ok = res.status === 200 && json.base === "NAD" && json.rates && typeof json.rates.USD === "number";
    report("GET /api/exchange-rates", ok, `Base: ${json.base}, USD: ${json.rates?.USD}, ZAR: ${json.rates?.ZAR}`);
  } catch (e: any) {
    report("GET /api/exchange-rates", false, e.message);
  }

  // 2. GET /api/youtube
  try {
    const { GET: getYouTube } = await import("../src/app/api/youtube/route");
    const res = await getYouTube();
    const json = await res.json();
    const ok = res.status === 200 && Array.isArray(json.videos);
    report("GET /api/youtube", ok, `Videos returned: ${json.videos?.length}, Source: ${json.source}`);
  } catch (e: any) {
    report("GET /api/youtube", false, e.message);
  }

  // 3. POST /api/auth/staff-login (Passcode test)
  try {
    const { POST: staffLogin } = await import("../src/app/api/auth/staff-login/route");

    // Test bad passcode
    const badReq = new Request("http://localhost:3000/api/auth/staff-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "WRONG" }),
    });
    const badRes = await staffLogin(badReq);
    const badJson = await badRes.json();
    const badOk = badRes.status === 401 && badJson.success === false;

    // Test good passcode
    const goodReq = new Request("http://localhost:3000/api/auth/staff-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: "REVIO2026" }),
    });
    const goodRes = await staffLogin(goodReq);
    const goodJson = await goodRes.json();
    const goodOk = goodRes.status === 200 && goodJson.success === true;

    report("POST /api/auth/staff-login (Reject invalid)", badOk, `Status: ${badRes.status}`);
    report("POST /api/auth/staff-login (Accept REVIO2026)", goodOk, `Status: ${goodRes.status}, Session: ${Boolean(goodJson.session)}`);
  } catch (e: any) {
    report("POST /api/auth/staff-login", false, e.message);
  }

  // 4. POST /api/contact
  try {
    const { POST: postContact } = await import("../src/app/api/contact/route");

    // Invalid payload test (missing email)
    const invalidReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test User", message: "Hi" }),
    });
    const invRes = await postContact(invalidReq);
    const invJson = await invRes.json();
    const invOk = invRes.status === 400;

    // Valid payload test
    const validReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Audit Contact",
        email: `audit-${Date.now()}@revio.test`,
        phone: "+264 81 123 4567",
        message: "This is an automated verification message.",
      }),
    });
    const valRes = await postContact(validReq);
    const valJson = await valRes.json();
    const valOk = valRes.status === 200 && valJson.success === true;

    report("POST /api/contact (Validation rejection)", invOk, `Status: ${invRes.status}, Error: ${invJson.error}`);
    report("POST /api/contact (Valid submission)", valOk, `Status: ${valRes.status}`);
  } catch (e: any) {
    report("POST /api/contact", false, e.message);
  }

  // 5. POST /api/sell
  try {
    const { POST: postSell } = await import("../src/app/api/sell/route");

    // Valid sell submission
    const sellReq = new Request("http://localhost:3000/api/sell", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Seller",
        phone: "+264811112222",
        make: "Toyota",
        model: "Fortuner 2.8 GD-6",
        year: 2023,
        mileage: 25000,
        asking_price: 620000,
        town: "Windhoek",
        email: "seller@revio.test",
        notes: "Automated API verification submission.",
      }),
    });
    const sellRes = await postSell(sellReq);
    const sellJson = await sellRes.json();
    const sellOk = sellRes.status === 200 && sellJson.success === true && Boolean(sellJson.id);
    report("POST /api/sell (Customer car submission)", sellOk, `Submission ID: ${sellJson.id}`);
  } catch (e: any) {
    report("POST /api/sell", false, e.message);
  }

  // 6. POST /api/notify (VIP Test Drive & Inquiries)
  try {
    const { POST: postNotify } = await import("../src/app/api/notify/route");

    const notifyReq = new Request("http://localhost:3000/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "booking",
        customerName: "VIP Test Driver",
        phone: "+264813334444",
        email: "driver@revio.test",
        vehicleTitle: "2024 Porsche 911 GT3",
        preferredDate: "2026-09-20",
        location: "Windhoek",
        notes: "Automated API booking verification.",
      }),
    });
    const notRes = await postNotify(notifyReq);
    const notJson = await notRes.json();
    const notOk = notRes.status === 200 && notJson.success === true;
    report("POST /api/notify (Booking & Lead ingestion)", notOk, `Lead ID: ${notJson.id}`);
  } catch (e: any) {
    report("POST /api/notify", false, e.message);
  }

  // 7. POST /api/notify-booking (Inspection Booking)
  try {
    const { POST: postNotifyBooking } = await import("../src/app/api/notify-booking/route");

    const bookingReq = new Request("http://localhost:3000/api/notify-booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicle: "2023 Ford Ranger Raptor",
        location: "Swakopmund",
        packageType: "150-Point Full Digital (N$ 1,450)",
        date: "2026-09-22",
        contactInfo: "Inspector Client - +264815556666",
      }),
    });
    const bRes = await postNotifyBooking(bookingReq);
    const bJson = await bRes.json();
    const bOk = bRes.status === 200 && bJson.success === true;
    report("POST /api/notify-booking (150-Pt Inspection Booking)", bOk, `Booking ID: ${bJson.id}`);
  } catch (e: any) {
    report("POST /api/notify-booking", false, e.message);
  }

  // 8. POST /api/ai-assistant (Inventory RAG)
  try {
    const { POST: postAiAssistant } = await import("../src/app/api/ai-assistant/route");

    const aiReq = new Request("http://localhost:3000/api/ai-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Looking for a Porsche or Toyota Hilux bakkie" }),
    });
    const aiRes = await postAiAssistant(aiReq);
    const aiJson = await aiRes.json();
    const aiOk = aiRes.status === 200 && typeof aiJson.reply === "string" && Array.isArray(aiJson.inventory);
    report("POST /api/ai-assistant (Grounding & Recommendation)", aiOk, `Recommended vehicles: ${aiJson.inventory?.length}`);
  } catch (e: any) {
    report("POST /api/ai-assistant", false, e.message);
  }

  console.log("\n================================================================================");
  console.log(`📊 API RESULTS: ${passed} Passed, ${failed} Failed`);
  console.log("================================================================================");

  if (failed > 0) process.exit(1);
}

runApiTests().catch(console.error);
