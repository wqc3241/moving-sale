"use server";

import { nanoid } from "nanoid";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function uploadPhoto(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  const ext = file.name.split(".").pop() || "jpg";
  const fileName = `${nanoid()}.${ext}`;
  const storagePath = `${user.id}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("photos")
    .upload(storagePath, file);

  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

  const {
    data: { publicUrl },
  } = supabase.storage.from("photos").getPublicUrl(storagePath);

  const { data: photo, error: dbError } = await supabase
    .from("photos")
    .insert({
      user_id: user.id,
      storage_path: storagePath,
      public_url: publicUrl,
    })
    .select()
    .single();

  if (dbError) throw new Error(`DB error: ${dbError.message}`);

  return { photoId: photo.id, publicUrl };
}

export async function getPhoto(photoId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("photos")
    .select("*")
    .eq("id", photoId)
    .single();
  return data;
}
