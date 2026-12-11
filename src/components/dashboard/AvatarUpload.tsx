"use client";

import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Avatar from "@/components/shared/Avatar";

export default function AvatarUpload({
  name,
  value,
  onChange,
}: {
  name: string;
  value: string | null;
  onChange: (url: string | null) => void;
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
    const res = await fetch("/api/profile/avatar", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    setUploading(false);

    if (!res.ok) return toast.error(data.error ?? "Upload failed");
    onChange(data.url);
    toast.success("Photo ready. Click Save changes to apply.");
  }

  return (
    <div className="flex items-center gap-5">
      <div className="relative">
        <Avatar name={name} src={value} size="xl" />
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
            <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
          </span>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-primary-600 text-white shadow hover:bg-primary-700"
          aria-label="Change photo"
        >
          <Camera className="h-4 w-4" />
        </button>
      </div>

      <div>
        <p className="font-semibold text-ink">Profile photo</p>
        <p className="mt-0.5 text-sm text-ink-muted">JPG, PNG or WEBP, max 4 MB</p>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="mt-1.5 text-sm font-medium text-red-600 hover:underline"
          >
            Remove photo
          </button>
        )}
      </div>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} className="hidden" />
    </div>
  );
}