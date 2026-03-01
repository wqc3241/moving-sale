import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Package, Upload } from "lucide-react";
import { ListingCard } from "@/components/listings/listing-card";
import Link from "next/link";
import type { Listing, ListingStatus } from "@/types";
import { ListingsFilter } from "@/components/listings/listings-filter";

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("listings")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  if (status && ["draft", "active", "sold", "excluded"].includes(status)) {
    query = query.eq("status", status);
  }

  const { data: listings } = await query;
  const allListings = (listings || []) as Listing[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Listings</h1>
        <Link href="/upload">
          <Button>
            <Upload className="mr-2 h-4 w-4" />
            Upload Photo
          </Button>
        </Link>
      </div>

      <ListingsFilter currentStatus={status} />

      {allListings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {status
                ? `No ${status} listings found.`
                : "No listings yet. Upload a photo to get started!"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} showActions />
          ))}
        </div>
      )}
    </div>
  );
}
