import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { createAdminClient } from "@/lib/supabase/admin";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const listingId = session.metadata?.listing_id;
    const sellerId = session.metadata?.seller_id;
    const buyerEmail = session.customer_details?.email || "unknown";

    if (!listingId || !sellerId) {
      console.error("Missing metadata in checkout session");
      return NextResponse.json({ received: true });
    }

    const supabase = createAdminClient();

    // Mark listing as sold (only if still active to prevent race conditions)
    const { data: listing, error: updateError } = await supabase
      .from("listings")
      .update({
        status: "sold",
        buyer_email: buyerEmail,
        sold_at: new Date().toISOString(),
      })
      .eq("id", listingId)
      .eq("status", "active")
      .select()
      .single();

    if (updateError) {
      console.error("Failed to update listing:", updateError);
      return NextResponse.json({ received: true });
    }

    // Create order record
    const { error: orderError } = await supabase.from("orders").insert({
      listing_id: listingId,
      seller_id: sellerId,
      buyer_email: buyerEmail,
      amount_cents: session.amount_total || listing.price_cents,
      stripe_checkout_session_id: session.id,
    });

    if (orderError) {
      console.error("Failed to create order:", orderError);
    }
  }

  return NextResponse.json({ received: true });
}
