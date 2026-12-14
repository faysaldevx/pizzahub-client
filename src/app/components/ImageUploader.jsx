"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadImage } from "@/app/lib/uploadImage";
import { cn } from "@/lib/utils";

/**
 * Upload one or many images to ImgBB (through /api/upload).
 * - value: array of image URLs
 * - onChange(newArray)
 * - multiple: allow several images (menu items) or just one (profile picture)
 */
export default function ImageUploader({ value = [], onChange, multiple = false, max = 5, className, onUploadingChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const setBusy = (busy) => {
    setUploading(busy);
    onUploadingChange?.(busy);
  };

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = ""; // allow choosing the same file again
    if (!files.length) return;

    const room = multiple ? max - value.length : 1;
    if (room <= 0) {
      toast.error(`You can upload up to ${max} images`);
      return;
    }

    setBusy(true);
    try {
      const urls = [];
      for (const file of files.slice(0, room)) {
        urls.push(await uploadImage(file));
      }
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
      toast.success(urls.length > 1 ? `${urls.length} images uploaded` : "Image uploaded");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const removeImage = (url) => onChange(value.filter((item) => item !== url));
  const canAddMore = multiple ? value.length < max : value.length === 0;

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {value.map((url) => (
        <div key={url} className="relative size-24 overflow-hidden rounded-xl border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Uploaded" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => removeImage(url)}
            className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-white transition hover:bg-brand-red"
            aria-label="Remove image"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}

      {canAddMore && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex size-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input text-xs text-muted-foreground transition hover:border-brand-orange hover:text-brand-orange disabled:opacity-60"
        >
          {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {uploading ? "Uploading…" : "Add image"}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp, image/gif"
        multiple={multiple}
        hidden
        onChange={handleFiles}
      />
    </div>
  );
}
