"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoDropzone } from "@/components/upload/photo-dropzone";
import { uploadPhoto } from "@/actions/photos";
import { toast } from "sonner";

export default function UploadPage() {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      // Resize image client-side if too large
      const resizedFile = await resizeImage(file, 2048);

      const formData = new FormData();
      formData.append("file", resizedFile);

      const { photoId, publicUrl } = await uploadPhoto(formData);

      toast.info("Photo uploaded! Analyzing with AI...");

      // Trigger AI identification
      const response = await fetch("/api/ai/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "AI analysis failed");
      }

      const { count } = await response.json();
      toast.success(`Found ${count} item${count !== 1 ? "s" : ""}! Review your listings.`);
      router.push(`/review/${photoId}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Upload failed"
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Upload Photo</h1>
        <p className="text-muted-foreground mt-1">
          Upload a photo of items you want to sell. Our AI will identify each
          item and create draft listings for you.
        </p>
      </div>
      <PhotoDropzone onUpload={handleUpload} isUploading={isUploading} />
    </div>
  );
}

async function resizeImage(file: File, maxDimension: number): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.width <= maxDimension && img.height <= maxDimension) {
        resolve(file);
        return;
      }

      const canvas = document.createElement("canvas");
      const ratio = Math.min(
        maxDimension / img.width,
        maxDimension / img.height
      );
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;

      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], file.name, { type: "image/jpeg" }));
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        0.85
      );
    };
    img.src = URL.createObjectURL(file);
  });
}
