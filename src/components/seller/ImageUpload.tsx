"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export default function ImageUpload({
  value,
  onChange,
  label = "Image",
  hint = "JPG, PNG or WEBP, max 4 MB",
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return toast.error("Image must be under 4 MB");

    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/seller/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setUploading(false);

    if (!res.ok) return toast.error(data.error ?? "Upload failed");
    onChange(data.url);
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">{label}</p>

      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-muted">
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(null)}
              className="absolute right-3 top-3 rounded-full bg-white p-1.5 text-ink shadow hover:text-red-600"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex flex-col items-center gap-2 p-6 text-ink-muted hover:text-primary-700"
          >
            {uploading ? <Loader2 className="h-8 w-8 animate-spin" /> : <ImagePlus className="h-8 w-8" />}
            <span className="text-sm font-medium">{uploading ? "Uploading..." : "Click to upload"}</span>
          </button>
        )}

        {uploading && value && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        )}
      </div>

      {value && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-2 text-sm font-medium text-primary-700 hover:underline"
        >
          Change image
        </button>
      )}
      <p className="mt-1 text-xs text-ink-muted">{hint}</p>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="hidden" />
    </div>
  );
}