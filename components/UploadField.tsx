"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Kind = "audio" | "image" | "video";

/**
 * Upload a file to the Supabase Storage `media` bucket and return its public
 * URL, or let the user paste a URL directly. Used for background music and
 * hero/background images in the invitation editor.
 */
export function UploadField({
  kind,
  value,
  onChange,
  label,
}: {
  kind: Kind;
  value: string;
  onChange: (url: string) => void;
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleFile(file: File) {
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

      const defExt = kind === "audio" ? "mp3" : kind === "video" ? "mp4" : "jpg";
      const ext = file.name.split(".").pop() || defExt;
      const safe = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-z0-9]+/gi, "-")
        .slice(0, 40);
      const rand = Math.random().toString(36).slice(2, 8);
      const path = `${uid}/${kind}/${safe}-${rand}.${ext}`;

      const { error } = await supabase.storage
        .from("media")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (error) throw error;

      const { data } = supabase.storage.from("media").getPublicUrl(path);
      onChange(data.publicUrl);
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setErrorMsg(e instanceof Error ? e.message : "Upload failed");
    }
  }

  const accept =
    kind === "audio" ? "audio/*" : kind === "video" ? "video/*" : "image/*";
  const uploadLabel =
    kind === "audio"
      ? "⬆ Upload audio"
      : kind === "video"
        ? "⬆ Upload video"
        : "⬆ Upload image";
  const placeholder =
    kind === "audio"
      ? "https://…/song.mp3"
      : kind === "video"
        ? "https://…/intro.mp4"
        : "https://…/photo.jpg";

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
          {status === "uploading" ? "Uploading…" : uploadLabel}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.target.value = "";
          }}
        />
        <span className="text-xs text-foreground/50">or paste a URL →</span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="min-w-[200px] flex-1 rounded-lg border border-gold-soft bg-white px-3 py-2 text-sm outline-none focus:border-gold"
        />
      </div>

      {status === "error" && (
        <p className="text-xs text-red-600">{errorMsg}</p>
      )}

      {/* Preview */}
      {value && status !== "uploading" && (
        <div className="pt-1">
          {kind === "audio" ? (
            <audio controls src={value} className="h-9 w-full max-w-sm" />
          ) : kind === "video" ? (
            <video controls src={value} className="h-32 rounded-lg border border-gold-soft" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="preview"
              className="h-24 w-40 rounded-lg border border-gold-soft object-cover"
            />
          )}
        </div>
      )}
    </div>
  );
}
