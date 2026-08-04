// scripts/seed-supabase.ts
// This script seeds Supabase with the mock data from the project.
// Run with: npm run seed

import { config } from "dotenv";
config({ path: ".env.local" });
import { createClient } from "@supabase/supabase-js";
import { MOCK_VEHICLES } from "../src/data/vehicles";
import { MOCK_REVIEWS } from "../src/data/reviews";
import { SAMPLE_INSPECTIONS } from "../src/data/inspections";
import { MOCK_MANUFACTURERS } from "../src/data/manufacturers";

// Initialize Supabase client with service role key for privileged upserts
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

async function upsertTable<T>(table: string, data: T[]) {
    const { data: result, error } = await supabase.from<T>(table).upsert(data, {
        onConflict: "id",
        returning: "minimal",
    });
    if (error) {
        console.error(`Error upserting ${table}:`, error);
    } else {
        console.log(`Upserted ${data.length} rows into ${table}`);
    }
}

async function main() {
    // Manufacturers
    const manufacturers = MOCK_MANUFACTURERS.map((m) => ({
        id: m.slug,
        slug: m.slug,
        name: m.name,
        country: m.country,
        logo: m.logo,
        hero_image: m.heroImage,
        description: m.description,
        reliability_score: m.reliabilityScore,
        common_issues: m.commonIssues,
        active_listings_count: m.activeListingsCount,
    }));
    await upsertTable("manufacturers", manufacturers);

    // Vehicles (assumes manufacturer_id matches slug)
    const vehicles = MOCK_VEHICLES.map((v) => ({
        id: v.id,
        title: v.title,
        price: v.price,
        market_price: v.market_price,
        mileage: v.mileage,
        year: v.year,
        condition_badge: v.conditionBadge,
        drivetrain: v.drivetrain,
        body_type: v.bodyType,
        horsepower: v.horsepower,
        service_history: v.serviceHistory,
        owners: v.owners,
        inspection_score: v.inspectionScore,
        images: v.images,
        manufacturer_id: v.manufacturerId,
    }));
    await upsertTable("vehicles", vehicles);

    // Reviews
    const reviews = MOCK_REVIEWS.map((r) => ({
        id: r.id,
        title: r.title,
        subtitle: r.subtitle,
        author: r.author,
        date: r.date,
        category: r.category,
        vehicle_id: r.vehicleId,
        make: r.make,
        model: r.model,
        rating: r.rating,
        read_time: r.readTime,
        cover_image: r.coverImage,
        summary: r.summary,
        zero_to_hundred: r.zeroToHundred,
        top_speed: r.topSpeed,
        power_output: r.powerOutput,
        verdict: r.verdict,
        pros: r.pros,
        cons: r.cons,
        sections: r.sections,
        video_url: r.videoUrl,
        trending: r.trending,
    }));
    await upsertTable("reviews", reviews);

    // Inspections
    const inspections = Object.values(SAMPLE_INSPECTIONS).map((i: any) => ({
        id: i.id,
        vehicle_id: i.vehicleId,
        inspector_name: i.inspectorName,
        date: i.inspectionDate || i.date,
        notes: i.roadTestNotes || i.notes,
        score: i.overallScore || i.score,
    }));
    await upsertTable("inspections", inspections);

    console.log("Seeding complete.");
}

main().catch((e) => console.error(e));
