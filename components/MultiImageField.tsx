"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Upload multiple images (for the photo slideshow) to the Supabase `media`
 * bucket. Shows thumbnails with remove buttons; also accepts pasted URLs.
 */
export function MultiImageField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (urls: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [url, setUrl] = useState("");

  async function handleFiles(files: FileList) {
    setStatus("uploading");
    setErrorMsg("");
    try {
      const supabase = createClient();
      // Read the session locally (no network round-trip, won't stall) — the
      // storage client attaches this session's token to the upload automatically.
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const uid = session?.user?.id;
      if (!uid)
        throw new Error(
          "Your sign-in session wasn't found in this browser. Reload the page (and sign in again if asked), then retry."
        );

      const added: string[] = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop() || "jpg";
        const rand = Math.random().toString(36).slice(2, 8);
        const path = `${uid}/slideshow/${rand}.${ext}`;
        const { error } = await supabase.storage
          .from("media")
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (error) throw error;
        added.push(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
      }
      onChange([...values, ...added]);
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setErrorMsg(e instanceof Error ? e.message : "Upload failed");
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-emerald">{label}</span>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={status === "uploading"}
          className="rounded-lg bg-emerald px-4 py-2 text-sm font-medium text-white hover:bg-emerald-light disabled:opacity-60"
        >
          {status === "uploading" ? "Uploading…" : "⬆ Add photos"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="or paste an image URL"
          className="min-w-[180px] flex-1 rounded-lg border border-gold-soft bg-white px-3 py-2 text-sm outline-none focus:border-gold"
        />
        <button
          type="button"
          onClick={() => {
            if (url.trim()) {
              onChange([...values, url.trim()]);
              setUrl("");
            }
          }}
          className="rounded-lg border border-gold px-3 py-2 text-sm font-medium text-gold hover:bg-gold/5"
        >
          Add URL
        </button>
      </div>

      {status === "error" && <p className="text-xs text-red-600">{errorMsg}</p>}

      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((src, i) => (
            <div key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Photo ${i + 1}`}
                className="h-20 w-28 rounded-lg border border-gold-soft object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(values.filter((_, idx) => idx !== i))}
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs text-white shadow"
                aria-label="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
