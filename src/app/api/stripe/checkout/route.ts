import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const { listingId } = await request.json();

    if (!listingId) {
      return NextResponse.json(
        { error: "listingId is required" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Get listing — must be active
    const { data: listing, error } = await supabase
      .from("listings")
      .select("*, profiles!listings_user_id_fkey(username, full_name)")
      .eq("id", listingId)
      .eq("status", "active")
      .single();

    if (error || !listing) {
      return NextResponse.json(
        { error: "Listing not found or no longer available" },
        { status: 404 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const sellerName = listing.profiles?.full_name || listing.profiles?.username || "Seller";

    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: listing.title,
              description: listing.description || undefined,
              images: listing.image_public_url
                ? [listing.image_public_url]
                : undefined,
            },
            unit_amount: listing.price_cents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        listing_id: listing.id,
        seller_id: listing.user_id,
      },
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/s/${listing.profiles?.username}/${listing.id}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
