"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Kind = "audio" | "image" | "video";

type LibItem = { name: string; url: string };

/**
 * Upload a file to the Supabase Storage `media` bucket and return its public
 * URL, pick one already in your collection (previously uploaded files), or
 * paste a URL directly. Used for music and images across the invitation editor.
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

  // Collection picker state.
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<LibItem[]>([]);
  const [libError, setLibError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function currentUid() {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const uid = session?.user?.id;
    if (!uid)
      throw new Error(
        "Your sign-in session wasn't found in this browser. Reload the page (and sign in again if asked), then retry."
      );
    return { supabase, uid };
  }

  async function handleFile(file: File) {
    setStatus("uploading");
    setErrorMsg("");
    try {
      const { supabase, uid } = await currentUid();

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

  async function openCollection() {
    setPickerOpen(true);
    setLoading(true);
    setLibError("");
    try {
      const { supabase, uid } = await currentUid();
      const { data, error } = await supabase.storage
        .from("media")
        .list(`${uid}/${kind}`, {
          limit: 100,
          sortBy: { column: "created_at", order: "desc" },
        });
      if (error) throw error;
      const files = (data ?? []).filter(
        (f) => f.name && f.name !== ".emptyFolderPlaceholder"
      );
      const mapped: LibItem[] = files.map((f) => {
        const { data: pub } = supabase.storage
          .from("media")
          .getPublicUrl(`${uid}/${kind}/${f.name}`);
        return { name: f.name, url: pub.publicUrl };
      });
      setItems(mapped);
    } catch (e) {
      setLibError(e instanceof Error ? e.message : "Couldn't load your collection");
    } finally {
      setLoading(false);
    }
  }

  function pick(url: string) {
    onChange(url);
    setPickerOpen(false);
  }

  async function deleteItem(name: string, url: string) {
    if (
      !window.confirm(
        "Delete this file from your collection permanently? This can't be undone."
      )
    )
      return;
    try {
      const { supabase, uid } = await currentUid();
      const { error } = await supabase.storage
        .from("media")
        .remove([`${uid}/${kind}/${name}`]);
      if (error) throw error;
      setItems((prev) => prev.filter((p) => p.name !== name));
      // If the deleted file was the one in use, clear the field.
      if (value === url) onChange("");
    } catch (e) {
      setLibError(e instanceof Error ? e.message : "Couldn't delete the file");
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
  const kindLabel =
    kind === "audio" ? "audio files" : kind === "video" ? "videos" : "images";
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
        <button
          type="button"
          onClick={openCollection}
          disabled={status === "uploading"}
          title="Choose from your collection"
          aria-label="Choose from your collection"
          className="rounded-lg border border-gold-soft bg-white px-3 py-2 text-base text-emerald hover:bg-background disabled:opacity-60"
        >
          🖼️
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

      {/* Collection picker modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gold-soft px-5 py-3">
              <h3 className="font-display text-lg font-semibold text-emerald">
                Your {kindLabel}
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded-lg px-2 py-1 text-sm text-foreground/60 hover:bg-background"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              {loading ? (
                <p className="py-10 text-center text-sm text-foreground/60">
                  Loading your collection…
                </p>
              ) : libError ? (
                <p className="py-10 text-center text-sm text-red-600">{libError}</p>
              ) : items.length === 0 ? (
                <p className="py-10 text-center text-sm text-foreground/60">
                  No {kindLabel} in your collection yet. Upload one and it&apos;ll
                  show up here next time.
                </p>
              ) : kind === "image" ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {items.map((it) => (
                    <div
                      key={it.name}
                      className={`group relative overflow-hidden rounded-lg border-2 transition hover:border-gold ${
                        value === it.url ? "border-gold" : "border-gold-soft"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => pick(it.url)}
                        className="block w-full"
                        aria-label="Use this image"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={it.url}
                          alt={it.name}
                          className="h-28 w-full object-cover transition group-hover:brightness-105"
                        />
                      </button>
                      <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => setPreviewUrl(it.url)}
                          aria-label="Preview this image"
                          title="Preview this image"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-sm text-white shadow transition hover:bg-black/80"
                        >
                          👁
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(it.name, it.url)}
                          aria-label="Delete this image"
                          title="Delete this image"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-sm text-white shadow transition hover:bg-red-600"
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="space-y-2">
                  {items.map((it) => (
                    <li
                      key={it.name}
                      className={`flex items-center gap-2 rounded-lg border pr-2 transition ${
                        value === it.url ? "border-gold" : "border-gold-soft"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => pick(it.url)}
                        className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2 text-left text-sm"
                      >
                        <span>{kind === "audio" ? "🎵" : "🎬"}</span>
                        <span className="truncate text-emerald">{it.name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteItem(it.name, it.url)}
                        aria-label="Delete this file"
                        title="Delete this file"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm text-foreground/60 hover:bg-red-600 hover:text-white"
                      >
                        🗑
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full-size image preview (lightbox) */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-6"
          onClick={() => setPreviewUrl(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="preview"
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={() => setPreviewUrl(null)}
            aria-label="Close preview"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg text-emerald shadow hover:bg-white"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
