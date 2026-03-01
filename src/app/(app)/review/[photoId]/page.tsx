"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CheckCircle, ArrowLeft } from "lucide-react";
import { ItemReviewCard } from "@/components/listings/item-review-card";
import { getListingsByPhoto, publishListings } from "@/actions/listings";
import { toast } from "sonner";
import type { Listing } from "@/types";

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const photoId = params.photoId as string;
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getListingsByPhoto(photoId);
        setListings(data as Listing[]);
      } catch {
        toast.error("Failed to load listings");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [photoId]);

  const handlePublishAll = async () => {
    setPublishing(true);
    try {
      await publishListings(photoId);
      toast.success("All items published!");
      router.push("/listings");
    } catch (error) {
      toast.error("Failed to publish");
    } finally {
      setPublishing(false);
    }
  };

  const handleRemove = (id: string) => {
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Review Items</h1>
          <p className="text-muted-foreground">
            Edit titles, descriptions, and prices before publishing.
          </p>
        </div>
      </div>

      {listings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <p className="text-muted-foreground">No items found for this photo.</p>
            <Button className="mt-4" onClick={() => router.push("/upload")}>
              Upload Another Photo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {listings.map((listing) => (
              <ItemReviewCard
                key={listing.id}
                listing={listing}
                onRemove={handleRemove}
              />
            ))}
          </div>

          <Button
            onClick={handlePublishAll}
            disabled={publishing || listings.length === 0}
            size="lg"
            className="w-full"
          >
            {publishing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Publish All ({listings.filter((l) => l.status === "draft").length}{" "}
                items)
              </>
            )}
          </Button>
        </>
      )}
    </div>
  );
}
