"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, Check, X } from "lucide-react";
import { updateListing, deleteListing } from "@/actions/listings";
import { toast } from "sonner";
import type { Listing } from "@/types";

export function ItemReviewCard({
  listing,
  onRemove,
}: {
  listing: Listing;
  onRemove: (id: string) => void;
}) {
  const [title, setTitle] = useState(listing.title);
  const [description, setDescription] = useState(listing.description);
  const [priceDollars, setPriceDollars] = useState(
    (listing.price_cents / 100).toFixed(2)
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const priceCents = Math.round(parseFloat(priceDollars) * 100);
      if (isNaN(priceCents) || priceCents < 0) {
        toast.error("Invalid price");
        return;
      }
      await updateListing(listing.id, {
        title,
        description,
        price_cents: priceCents,
      });
      setDirty(false);
      toast.success("Saved");
    } catch (error) {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteListing(listing.id);
      onRemove(listing.id);
      toast.success("Item removed");
    } catch (error) {
      toast.error("Failed to remove");
    }
  };

  const markDirty = () => setDirty(true);

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="secondary" className="shrink-0">
            {listing.status}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            className="text-destructive hover:text-destructive h-8 w-8"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`title-${listing.id}`}>Title</Label>
          <Input
            id={`title-${listing.id}`}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              markDirty();
            }}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`desc-${listing.id}`}>Description</Label>
          <Textarea
            id={`desc-${listing.id}`}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              markDirty();
            }}
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`price-${listing.id}`}>Price ($)</Label>
          <Input
            id={`price-${listing.id}`}
            type="number"
            step="0.01"
            min="0"
            value={priceDollars}
            onChange={(e) => {
              setPriceDollars(e.target.value);
              markDirty();
            }}
          />
        </div>

        {dirty && (
          <Button
            onClick={handleSave}
            disabled={saving}
            size="sm"
            className="w-full"
          >
            <Check className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
