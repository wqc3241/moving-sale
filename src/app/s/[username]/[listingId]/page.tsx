import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BuyButton } from "@/components/public/buy-button";
import type { Profile, Listing } from "@/types";

interface Props {
  params: Promise<{ username: string; listingId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username, listingId } = await params;
  const supabase = createAdminClient();

  const { data: listing } = await supabase
    .from("listings")
    .select("title, description, price_cents, image_public_url")
    .eq("id", listingId)
    .single();

  if (!listing) return { title: "Not Found" };

  return {
    title: `${listing.title} - $${(listing.price_cents / 100).toFixed(2)}`,
    description: listing.description,
    openGraph: {
      title: listing.title,
      description: listing.description,
      images: [listing.image_public_url],
    },
  };
}

export default async function ListingDetailPage({ params }: Props) {
  const { username, listingId } = await params;
  const supabase = createAdminClient();

  // Verify seller exists
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (!profile) notFound();

  // Get listing
  const { data: listing } = await supabase
    .from("listings")
    .select("*")
    .eq("id", listingId)
    .eq("user_id", profile.id)
    .single();

  if (!listing || !["active", "sold"].includes(listing.status)) {
    notFound();
  }

  const typedListing = listing as Listing;
  const isSold = typedListing.status === "sold";

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4">
          <Link
            href={`/s/${username}`}
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to {(profile as Profile).full_name || username}&apos;s shop
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto grid gap-8 md:grid-cols-2">
          <div className="relative aspect-square rounded-lg overflow-hidden">
            <Image
              src={typedListing.image_public_url}
              alt={typedListing.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            {isSold && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge className="text-lg px-4 py-2 bg-red-600">SOLD</Badge>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">{typedListing.title}</h1>
              <p className="text-3xl font-bold mt-2">
                ${(typedListing.price_cents / 100).toFixed(2)}
              </p>
            </div>

            <Separator />

            <div>
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {typedListing.description}
              </p>
            </div>

            <Separator />

            {isSold ? (
              <div className="p-4 bg-muted rounded-lg text-center">
                <p className="text-muted-foreground font-medium">
                  This item has been sold.
                </p>
              </div>
            ) : (
              <BuyButton listingId={typedListing.id} />
            )}

            <p className="text-xs text-muted-foreground text-center">
              Sold by {(profile as Profile).full_name || username}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
