import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { identifyItems } from "@/lib/anthropic/client";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { photoId } = await request.json();
    if (!photoId) {
      return NextResponse.json({ error: "photoId required" }, { status: 400 });
    }

    // Get the photo
    const { data: photo, error: photoError } = await supabase
      .from("photos")
      .select("*")
      .eq("id", photoId)
      .eq("user_id", user.id)
      .single();

    if (photoError || !photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    // Call Claude Vision
    const items = await identifyItems(photo.public_url);

    // Store raw response and mark as processed
    await supabase
      .from("photos")
      .update({
        ai_processed: true,
        ai_raw_response: { items },
      })
      .eq("id", photoId);

    // Create draft listings for each item
    const listings = items.map((item) => ({
      user_id: user.id,
      photo_id: photoId,
      title: item.title,
      description: item.description,
      price_cents: item.price_cents,
      status: "draft" as const,
      image_public_url: photo.public_url,
    }));

    const { data: createdListings, error: listingsError } = await supabase
      .from("listings")
      .insert(listings)
      .select();

    if (listingsError) {
      return NextResponse.json(
        { error: `Failed to create listings: ${listingsError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      items: createdListings,
      count: createdListings.length,
    });
  } catch (error) {
    console.error("AI identify error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI processing failed" },
      { status: 500 }
    );
  }
}
