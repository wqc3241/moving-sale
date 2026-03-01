"use client";

import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trash2, Eye, EyeOff } from "lucide-react";
import { updateListing, deleteListing } from "@/actions/listings";
import { toast } from "sonner";
import type { Listing } from "@/types";

const statusColors: Record<string, string> = {
  draft: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  sold: "bg-blue-100 text-blue-800",
  excluded: "bg-gray-100 text-gray-800",
};

export function ListingCard({
  listing,
  showActions = false,
}: {
  listing: Listing;
  showActions?: boolean;
}) {
  const handleToggleStatus = async () => {
    try {
      const newStatus = listing.status === "active" ? "excluded" : "active";
      await updateListing(listing.id, { status: newStatus });
      toast.success(
        newStatus === "active" ? "Listing activated" : "Listing hidden"
      );
    } catch (error) {
      toast.error("Failed to update listing");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteListing(listing.id);
      toast.success("Listing deleted");
    } catch (error) {
      toast.error("Failed to delete listing");
    }
  };

  return (
    <Card className="overflow-hidden group">
      <div className="relative aspect-square">
        <Image
          src={listing.image_public_url}
          alt={listing.title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <Badge
          className={`absolute top-2 left-2 ${statusColors[listing.status]}`}
          variant="secondary"
        >
          {listing.status}
        </Badge>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold truncate">{listing.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
          {listing.description}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold">
            ${(listing.price_cents / 100).toFixed(2)}
          </span>
          {showActions && listing.status !== "sold" && (
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleToggleStatus}
                title={
                  listing.status === "active" ? "Hide listing" : "Show listing"
                }
              >
                {listing.status === "active" ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                className="text-destructive hover:text-destructive"
                title="Delete listing"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
