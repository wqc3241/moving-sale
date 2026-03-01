import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, ShoppingCart } from "lucide-react";
import type { Profile, Listing } from "@/types";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const supabase = createAdminClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, username")
    .eq("username", username)
    .single();

  if (!profile) return { title: "Not Found" };

  return {
    title: `${profile.full_name || profile.username}'s Moving Sale`,
    description: `Browse items for sale from ${profile.full_name || profile.username}`,
    openGraph: {
      title: `${profile.full_name || profile.username}'s Moving Sale`,
      description: `Browse items for sale from ${profile.full_name || profile.username}`,
    },
  };
}

export default async function SellerPage({ params }: Props) {
  const { username } = await params;
  const supabase = createAdminClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (!profile) notFound();

  const { data: listings } = await supabase
    .from("listings")
    .select("*")
    .eq("user_id", profile.id)
    .in("status", ["active", "sold"])
    .order("created_at", { ascending: false });

  const allListings = (listings || []) as Listing[];
  const activeListings = allListings.filter((l) => l.status === "active");
  const soldCount = allListings.filter((l) => l.status === "sold").length;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-8 text-center">
          <div className="flex justify-center mb-3">
            <div className="rounded-full bg-primary p-3">
              <Package className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">
            {(profile as Profile).full_name || username}&apos;s Moving Sale
          </h1>
          <p className="text-muted-foreground mt-1">
            {activeListings.length} item{activeListings.length !== 1 ? "s" : ""}{" "}
            available
            {soldCount > 0 && ` · ${soldCount} sold`}
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {activeListings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground">
                No items available right now.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeListings.map((listing) => (
              <Link
                key={listing.id}
                href={`/s/${username}/${listing.id}`}
                className="group"
              >
                <Card className="overflow-hidden transition-shadow hover:shadow-lg">
                  <div className="relative aspect-square">
                    <Image
                      src={listing.image_public_url}
                      alt={listing.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-200"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold truncate">{listing.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                      {listing.description}
                    </p>
                    <p className="text-lg font-bold mt-2">
                      ${(listing.price_cents / 100).toFixed(2)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Powered by{" "}
        <Link href="/" className="underline hover:text-foreground">
          Moving Sale
        </Link>
      </footer>
    </div>
  );
}
