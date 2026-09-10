import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

const getAdmin = getAdminSupabase;

// Valid columns for 'blog_posts' in Supabase:
// id (uuid), title, slug, category, author, cover_image, summary, content, tags, video_url, published, featured, created_at, updated_at

export async function GET(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    let query = admin
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (search) {
      query = query.or(`title.ilike.%${search}%,summary.ilike.%${search}%,category.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();

    if (!body.title) {
      return NextResponse.json({ error: "Article title is required" }, { status: 400 });
    }

    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const summary = body.summary || body.excerpt || "Expert advice and guide from the Revio automotive team.";

    const payload = {
      title: body.title,
      slug,
      category: body.category || "Buying Guides",
      author: body.author || "Revio Automotive Intelligence",
      cover_image: body.cover_image || "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      summary,
      content: body.content || "",
      tags: Array.isArray(body.tags) ? body.tags : ["Automotive", "Namibia"],
      video_url: body.video_url || null,
      published: body.published !== undefined ? Boolean(body.published) : true,
      featured: Boolean(body.featured),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await admin.from("blog_posts").insert([payload]).select();
    if (error) throw error;

    revalidatePath("/advice");
    revalidatePath(`/advice/${slug}`);
    revalidatePath("/");

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = getAdmin();
    const body = await req.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "Missing article ID" }, { status: 400 });

    const update: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (fields.title !== undefined) update.title = fields.title;
    if (fields.slug !== undefined) update.slug = fields.slug;
    if (fields.category !== undefined) update.category = fields.category;
    if (fields.author !== undefined) update.author = fields.author;
    if (fields.cover_image !== undefined) update.cover_image = fields.cover_image;
    if (fields.summary !== undefined || fields.excerpt !== undefined) {
      update.summary = fields.summary || fields.excerpt;
    }
    if (fields.content !== undefined) update.content = fields.content;
    if (fields.tags !== undefined) update.tags = fields.tags;
    if (fields.video_url !== undefined) update.video_url = fields.video_url;
    if (fields.published !== undefined) update.published = Boolean(fields.published);
    if (fields.featured !== undefined) update.featured = Boolean(fields.featured);

    const { data, error } = await admin
      .from("blog_posts")
      .update(update)
      .eq("id", id)
      .select();
    if (error) throw error;

    revalidatePath("/advice");
    if (fields.slug) revalidatePath(`/advice/${fields.slug}`);
    revalidatePath("/");

    return NextResponse.json({ data: data?.[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = getAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing article ID" }, { status: 400 });

    const { error } = await admin.from("blog_posts").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/advice");
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
