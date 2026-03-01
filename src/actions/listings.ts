"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ListingStatus } from "@/types";

export async function updateListing(
  listingId: string,
  data: { title?: string; description?: string; price_cents?: number; status?: ListingStatus }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("listings")
    .update(data)
    .eq("id", listingId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/listings");
  revalidatePath("/dashboard");
}

export async function publishListings(photoId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("listings")
    .update({ status: "active" })
    .eq("photo_id", photoId)
    .eq("user_id", user.id)
    .eq("status", "draft");

  if (error) throw new Error(error.message);

  revalidatePath("/listings");
  revalidatePath("/dashboard");
}

export async function deleteListing(listingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("listings")
    .delete()
    .eq("id", listingId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/listings");
  revalidatePath("/dashboard");
}

export async function getListingsByPhoto(photoId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { data } = await supabase
    .from("listings")
    .select("*")
    .eq("photo_id", photoId)
    .eq("user_id", user.id)
    .order("created_at");

  return data || [];
}

export async function getUserListings(status?: ListingStatus) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  let query = supabase
    .from("listings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data } = await query;
  return data || [];
}
