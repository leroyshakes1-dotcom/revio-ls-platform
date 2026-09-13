import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

const getAdmin = getAdminSupabase;

// GET /api/cms/reviews — fetch all reviews
export async function GET(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    let query = admin
      .from("reviews")
      .select("*")
      .order("published_at", { ascending: false });

    if (search) {
      query = query.or(`title.ilike.%${search}%,summary.ilike.%${search}%,make.ilike.%${search}%,model.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/cms/reviews — create new review / import video
export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();

    const videoId = body.youtube_video_id || "HWoyFd2jaZw";
    const id = body.id || `rev-${Date.now()}`;

    const payload = {
      id,
      title: body.title || `L.S Performance Review (${videoId})`,
      subtitle: body.subtitle || "L.S Performance Road Test & Diagnostic Evaluation",
      author: body.author || "Patrick Ileka",
      date: body.date || new Date().toISOString().split("T")[0],
      category: body.category || "Performance Review",
      vehicle_id: (body.vehicle_id && body.vehicle_id !== "" && body.vehicle_id !== "null") ? body.vehicle_id : null,
      make: body.make || "Toyota",
      model: body.model || "Hilux",
      rating: Number(body.rating) || 9.5,
      read_time: body.read_time || "8 min watch",
      cover_image: body.cover_image || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      summary: body.summary || "Complete road test, telemetry evaluation, and buying advice.",
      video_url: body.video_url || `https://www.youtube.com/embed/${videoId}`,
      youtube_url: body.youtube_url || `https://www.youtube.com/watch?v=${videoId}`,
      youtube_video_id: videoId,
      thumbnail_url: body.thumbnail_url || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      duration_seconds: body.duration_seconds || 480,
      trending: Boolean(body.trending),
      status: body.status || "published",
      published_at: body.published_at || new Date().toISOString(),
    };

    const { data, error } = await admin.from("reviews").upsert([payload]).select();
    if (error) throw error;

    revalidatePath("/ls-performance");
    revalidatePath("/");

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PUT /api/cms/reviews — update review
export async function PUT(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "Missing review ID" }, { status: 400 });

    if (fields.vehicle_id !== undefined) {
      fields.vehicle_id = (fields.vehicle_id && fields.vehicle_id !== "" && fields.vehicle_id !== "null") ? fields.vehicle_id : null;
    }

    const { data, error } = await admin
      .from("reviews")
      .update(fields)
      .eq("id", id)
      .select();
    if (error) throw error;

    revalidatePath("/ls-performance");
    revalidatePath("/");

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/cms/reviews — delete review
export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing review ID" }, { status: 400 });

    const { error } = await admin.from("reviews").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/ls-performance");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
