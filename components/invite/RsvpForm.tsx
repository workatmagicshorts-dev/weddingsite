"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { usePreview } from "./PreviewContext";

export function RsvpForm({
  invitationId,
  interactive,
  variant = "dark",
}: {
  invitationId?: string;
  interactive: boolean;
  variant?: "dark" | "light" | "festive";
}) {
  const preview = usePreview();
  const light = variant === "light";
  const festive = variant === "festive";

  const labelCls = festive
    ? "text-festive-cream"
    : light
      ? "text-sage-deep"
      : "text-gold-soft/80";
  // Small uppercase eyebrow ("YOUR REPLY").
  const eyebrowCls = festive
    ? "text-fuchsia"
    : light
      ? "text-heritage-gold"
      : "text-gold-soft/80";
  const fieldCls = festive
    ? "w-full rounded-lg border border-festive-gold/50 bg-festive-cream px-4 py-2.5 text-maroon outline-none placeholder:text-maroon/40 focus:border-fuchsia"
    : light
      ? "w-full rounded-lg border border-heritage-gold/40 bg-cream px-4 py-2.5 text-forest outline-none placeholder:text-forest/40 focus:border-heritage-gold"
      : "w-full rounded-lg border border-gold/30 bg-emerald/30 px-4 py-2.5 text-gold-soft outline-none placeholder:text-gold-soft/40 focus:border-gold";
  const btnCls = festive
    ? "w-full rounded-lg bg-gradient-to-r from-saffron to-fuchsia px-4 py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
    : light
      ? "w-full rounded-lg bg-heritage-gold px-4 py-3 font-medium text-cream transition hover:brightness-105 disabled:opacity-60"
      : "w-full rounded-lg bg-gold px-4 py-3 font-medium text-emerald transition hover:brightness-105 disabled:opacity-60";

  // Big tappable reply cards (the two choices).
  const cardTitleCls = festive
    ? "text-maroon"
    : light
      ? "text-forest"
      : "text-gold-soft";
  const cardSubCls = festive
    ? "text-fuchsia"
    : light
      ? "text-heritage-gold"
      : "text-gold-soft/70";
  function cardCls(active: boolean) {
    const base =
      "w-full rounded-2xl border px-6 py-6 text-center shadow-sm transition";
    if (festive)
      return `${base} ${active ? "border-fuchsia bg-festive-cream ring-2 ring-fuchsia/50" : "border-festive-gold/50 bg-festive-cream/90 hover:border-fuchsia"}`;
    if (light)
      return `${base} ${active ? "border-heritage-gold bg-cream ring-2 ring-heritage-gold/50" : "border-heritage-gold/50 bg-cream hover:border-heritage-gold"}`;
    return `${base} ${active ? "border-gold bg-emerald/40 ring-2 ring-gold/50" : "border-gold/40 bg-emerald/25 hover:border-gold"}`;
  }

  const [name, setName] = useState("");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (attending === null) return;
    if (!interactive) {
      setStatus("done");
      return;
    }
    if (!invitationId) return;
    setStatus("sending");
    const supabase = createClient();
    const { error } = await supabase.from("rsvps").insert({
      invitation_id: invitationId,
      guest_name: name,
      attending,
      message: message || null,
    });
    setStatus(error ? "error" : "done");
  }

  // Locked review preview: the RSVP isn't live until the invite is published.
  if (preview) {
    return (
      <div
        className={`rounded-2xl border border-dashed p-8 text-center ${
          festive
            ? "border-festive-gold/50 bg-festive-cream/70 text-maroon"
            : light
              ? "border-heritage-gold/50 bg-cream/70 text-forest"
              : "border-gold/40 bg-emerald/30 text-gold-soft"
        }`}
      >
        <p className="font-display text-2xl">🔒 RSVP is locked</p>
        <p
          className={`mt-1 text-sm ${
            festive ? "text-maroon/70" : light ? "text-sage-deep" : "text-gold-soft/80"
          }`}
        >
          This is a preview. Guests will be able to RSVP once the invitation is
          published.
        </p>
      </div>
    );
  }

  if (status === "done") {
    return (
      <div
        className={`rounded-2xl border p-8 text-center ${
          festive
            ? "border-festive-gold/50 bg-festive-cream text-maroon"
            : light
              ? "border-heritage-gold/40 bg-cream text-forest"
              : "border-gold/40 bg-emerald/40 text-gold-soft"
        }`}
      >
        <p className="font-display text-2xl">
          {attending ? "See you there! 💛" : "You'll be missed 💌"}
        </p>
        <p
          className={`mt-1 text-sm ${
            festive ? "text-maroon/70" : light ? "text-sage-deep" : "text-gold-soft/80"
          }`}
        >
          Your response has been received.
        </p>
      </div>
    );
  }

  const ReplyCard = ({ yes }: { yes: boolean }) => (
    <button
      type="button"
      onClick={() => setAttending(yes)}
      aria-pressed={attending === yes}
      className={cardCls(attending === yes)}
    >
      <p
        className={`font-display text-2xl font-semibold tracking-[0.12em] ${cardTitleCls}`}
      >
        {yes ? "HAPPILY, YES" : "SADLY, NO"}
      </p>
      <p className={`mt-1 font-display text-lg italic ${cardSubCls}`}>
        {yes ? "We will be there" : "Sending our love instead"}
      </p>
    </button>
  );

  return (
    <form onSubmit={submit} className="space-y-5 text-left">
      {/* The two big reply choices. */}
      <div>
        <p
          className={`mb-3 text-center text-xs uppercase tracking-[0.3em] ${eyebrowCls}`}
        >
          Your reply
        </p>
        <div className="space-y-4">
          <ReplyCard yes={true} />
          <ReplyCard yes={false} />
        </div>
      </div>

      {/* After a choice is tapped, collect the guest's name + a note. */}
      {attending !== null && (
        <div className="animate-fade-up space-y-4">
          <div>
            <label className={`mb-1 block text-sm ${labelCls}`}>Your Name*</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldCls}
              placeholder="Your name"
            />
          </div>

          <div>
            <label className={`mb-1 block text-sm ${labelCls}`}>
              Your Message <span className="opacity-60">(optional)</span>
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={fieldCls}
              placeholder="Share your wishes…"
            />
          </div>

          {status === "error" && (
            <p className={`text-sm ${light ? "text-red-600" : "text-red-300"}`}>
              Something went wrong. Please try again.
            </p>
          )}

          <button type="submit" disabled={status === "sending"} className={btnCls}>
            {status === "sending"
              ? "Sending…"
              : attending
                ? "Confirm — We'll be there 💛"
                : "Send our love 💌"}
          </button>
        </div>
      )}
    </form>
  );
}
