"use client";

import { useEffect, useRef, useState } from "react";
import type { InvitationData } from "@/lib/types";
import { RsvpForm } from "./RsvpForm";
import { StyledText, withLineBreaks } from "./StyledText";
import { FavouritesCarousel } from "./FavouritesCarousel";

/* ------------------------------------------------------------------ *
 * Shiv Parwati Template
 * A painted Kerala Hindu wedding invitation on aged parchment, themed on
 * Shiva & Parvathi. Each section is a full-bleed painting (joined hands,
 * Ganesha, trishul, bells, lotuses, oil lamps) with text overlaid in the
 * clear parchment zones. Palette: parchment / maroon / antique gold.
 * ------------------------------------------------------------------ */

const A = "/templates/shiv-parvati";
const MAROON = "#7a1f2b";
const BROWN = "#5e4428";
const GOLD = "#a9772c";
const SERIF = "font-[family-name:var(--font-cormorant)]";
const SCRIPT = "font-[family-name:var(--font-greatvibes)]";

const label =
  "text-[0.7rem] font-semibold uppercase tracking-[0.3em] " + SERIF;

function fmt(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { day: "", month: "", year: "", line: iso };
  return {
    day: String(d.getDate()).padStart(2, "0"),
    month: d.toLocaleDateString("en-US", { month: "long" }).toUpperCase(),
    year: String(d.getFullYear()),
    line:
      d.toLocaleDateString("en-US", { weekday: "long" }) +
      " | " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

function useCountdown(iso: string) {
  const target = new Date(iso).getTime();
  const calc = () => {
    const ms = Math.max(0, target - Date.now());
    const s = Math.floor(ms / 1000);
    return {
      d: Math.floor(s / 86400),
      h: Math.floor((s % 86400) / 3600),
      m: Math.floor((s % 3600) / 60),
      s: s % 60,
    };
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return t;
}

/** Full-bleed painted section: image sets the height, text overlays on top. */
function Portrait({
  src,
  children,
}: {
  src: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative w-full">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="block w-full" loading="lazy" />
      <div className="absolute inset-0">{children}</div>
    </section>
  );
}

/** A text block pinned at a vertical % of the painted section. */
function At({
  top,
  children,
  px = "12%",
  dx,
}: {
  top: string;
  children: React.ReactNode;
  px?: string;
  /** Horizontal nudge (e.g. "1%") to align with off-centre baked art. */
  dx?: string;
}) {
  return (
    <div
      className="absolute left-0 right-0 flex flex-col items-center text-center"
      style={{
        top,
        paddingLeft: px,
        paddingRight: px,
        transform: dx ? `translateX(${dx})` : undefined,
      }}
    >
      {children}
    </div>
  );
}

export function ShivParvatiTemplate({
  data,
  invitationId,
  interactive = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const music = data.backgroundMusic;
  const introVideo = data.introVideo;
  const when = fmt(data.eventDate);
  const cd = useCountdown(data.eventDate);
  const s = data.sections;
  const fs = (k: string) => data.fieldStyles?.[k];

  // Which partner leads (name + family). Default (false) = groom first.
  const first = data.brideFirst ? data.bride : data.groom;
  const second = data.brideFirst ? data.groom : data.bride;
  const firstKey = data.brideFirst ? "bride.name" : "groom.name";
  const secondKey = data.brideFirst ? "groom.name" : "bride.name";

  function openInvite() {
    setOpen(true);
    // Muted video doesn't consume the tap's one-media budget, so music can
    // start on the same tap.
    videoRef.current?.play().catch(() => {});
    const a = audioRef.current;
    if (a && music) {
      a.volume = 0.6;
      a.play().then(() => setMusicOn(true)).catch(() => {});
    }
  }
  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setMusicOn(true)).catch(() => {});
    else {
      a.pause();
      setMusicOn(false);
    }
  }

  const events = (data.mainEvents || []).slice(0, 6);
  // Pick the icon by the function name. Asset art: "mehendi" = henna hand,
  // "haldi" = brass bowl with marigolds, "sangeet" = festive lantern + gift,
  // "couple" = the couple's joined hands (wedding/union), "reception" =
  // standing brass lamp, "thali" = ceremonial books (fallback).
  const iconFor = (title?: string) => {
    const t = (title || "").toLowerCase();
    if (/mehendi|mehndi|mehandi|mahendi|henna/.test(t)) return "mehendi";
    if (/haldi|hald|pithi|ubtan/.test(t)) return "haldi";
    if (/sangeet|sangeeth|cocktail|dance|music/.test(t)) return "sangeet";
    if (/reception|party|dinner/.test(t)) return "reception";
    if (/wedding|ceremony|vivah|phere|pheras|shaadi|shadi|marriage|varmala|jaimala|nikah|baraat/.test(t)) return "couple";
    return "thali";
  };

  return (
    <div className="relative w-full" style={{ backgroundColor: "#f3e7cf" }}>
      {music && <audio ref={audioRef} src={music} loop preload="none" />}

      {/* Music toggle */}
      {open && music && (
        <button
          onClick={toggleMusic}
          className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-[#f3e7cf]/90 shadow-md ring-1 ring-[#a9772c]/40"
          aria-label={musicOn ? "Mute music" : "Play music"}
          style={{ color: MAROON }}
        >
          {musicOn ? "🔊" : "🔈"}
        </button>
      )}

      {/* ===================== BODY ===================== */}
      {/* Intro reveal video — plays (muted) once on open. Video only, no overlay. */}
      {introVideo && (
        <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden" style={{ backgroundColor: "#f3e7cf" }}>
          <video
            ref={videoRef}
            src={introVideo}
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        </section>
      )}

      {/* "The Wedding Of" — painted hands with the couple's names overlaid.
          Names + "&" are one centred stack (the baked "&" and the lower
          divider were removed from cover-v3.webp), so the ampersand always
          sits cleanly between the names. */}
      <Portrait src={`${A}/cover-v3.webp`}>
        <At top="30%" px="16%" dx="1%">
          <p className={`text-6xl leading-tight ${SCRIPT}`} style={{ color: MAROON }}>
            <StyledText s={fs(firstKey)}>{first.name}</StyledText>
          </p>
          <p className={`my-1 text-4xl leading-none ${SCRIPT}`} style={{ color: GOLD }}>
            &amp;
          </p>
          <p className={`text-6xl leading-tight ${SCRIPT}`} style={{ color: MAROON }}>
            <StyledText s={fs(secondKey)}>{second.name}</StyledText>
          </p>
        </At>
      </Portrait>

      {/* Family invitation */}
      <Portrait src={`${A}/family-v4.webp`}>
        <At top="20%" px="15%">
          <p className={`text-[0.95rem] font-semibold ${SERIF}`} style={{ color: MAROON }}>
            {withLineBreaks(first.parents)}
          </p>
          {data.grandparents && (
            <p className={`mt-1 text-xs ${SERIF}`} style={{ color: BROWN }}>
              <StyledText s={fs("grandparents")}>{withLineBreaks(data.grandparents)}</StyledText>
            </p>
          )}
          <p className={`mt-4 text-sm leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            Cordially solicit your gracious presence on the auspicious occasion
            of the wedding of their beloved
          </p>
          <p className={`mt-4 text-5xl leading-tight ${SCRIPT}`} style={{ color: MAROON }}>
            <StyledText s={fs(firstKey)}>{first.name}</StyledText>
          </p>
          <p className={`text-lg italic ${SERIF}`} style={{ color: GOLD }}>
            with
          </p>
          <p className={`text-5xl leading-tight ${SCRIPT}`} style={{ color: MAROON }}>
            <StyledText s={fs(secondKey)}>{second.name}</StyledText>
          </p>
          <p className={`mt-12 text-[0.95rem] font-semibold ${SERIF}`} style={{ color: MAROON }}>
            {withLineBreaks(second.parents)}
          </p>
        </At>
      </Portrait>

      {/* A Divine Union — text sits in the lower clear parchment zone, below
          the painted feet (heading under the baked trishul, message under the
          baked lotus divider). */}
      <Portrait src={`${A}/union-v2.webp`}>
        <At top="55%" px="16%">
          <p className={`text-xl ${SERIF}`} style={{ color: MAROON, letterSpacing: "0.2em" }}>
            A DIVINE UNION
          </p>
          <p className={`mt-4 text-sm italic leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            The divine union of Shiva and Parvathi symbolises a love that is
            eternal, built on trust, compassion and unwavering togetherness.
          </p>
        </At>
        <At top="84%" px="16%">
          <p className={`text-sm italic leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            <StyledText s={fs("welcomeMessage")}>{withLineBreaks(data.welcomeMessage)}</StyledText>
          </p>
        </At>
      </Portrait>

      {/* The Couple — swipeable photo carousel set into the painted frame of the
          Shiva & Parvathi couple page (couple-bg-v1). */}
      {data.slideshow && data.slideshow.length > 0 && (
        <Portrait src={`${A}/couple-bg-v1.webp`}>
          <div className="absolute inset-x-0 top-[31%] flex justify-center">
            <div className="w-[58%]">
              <FavouritesCarousel images={data.slideshow} variant="shiv" bare />
            </div>
          </div>
        </Portrait>
      )}

      {/* Save the date + countdown. container-type lets the overlay text scale
          with the image width (cqi units), so the date block holds the same
          position relative to the baked art on narrow phones as on wider
          screens. clamp() caps each size at its original px, so ≥~540px is
          unchanged. */}
      {s.countdown && (
        <div style={{ containerType: "inline-size" }}>
          <Portrait src={`${A}/date-v9.webp`}>
            <At top="27%">
              <p className={label} style={{ color: MAROON }}>
                Save the Date
              </p>
            </At>
            <At top="33%">
              <p
                className={`font-semibold leading-none ${SERIF}`}
                style={{ color: MAROON, fontSize: "clamp(2.25rem, 11cqi, 3.75rem)" }}
              >
                {when.day}
              </p>
              <p
                className={`tracking-[0.3em] ${SERIF}`}
                style={{
                  color: BROWN,
                  marginTop: "clamp(2px, 0.7cqi, 4px)",
                  fontSize: "clamp(0.72rem, 2.6cqi, 0.875rem)",
                }}
              >
                {when.month} {when.year}
              </p>
              <p
                className={SERIF}
                style={{
                  color: BROWN,
                  marginTop: "clamp(4px, 1.5cqi, 8px)",
                  fontSize: "clamp(0.66rem, 2.2cqi, 0.75rem)",
                }}
              >
                {when.line}
              </p>
            </At>
            {/* Countdown numbers sit in the empty upper half of the baked-in
                boxes (boxes span ~53–61%; labels are baked at the bottom ~61%). */}
            <div
              className="absolute inset-x-0 flex justify-center"
              style={{ top: "54.5%", paddingLeft: "12%", paddingRight: "12%" }}
            >
              <div className="flex w-full justify-between">
                {[cd.d, cd.h, cd.m, cd.s].map((n, i) => (
                  <span
                    key={i}
                    className={`w-1/4 text-center font-semibold ${SERIF}`}
                    style={{ color: MAROON, fontSize: "clamp(1rem, 4.4cqi, 1.5rem)" }}
                  >
                    {String(n).padStart(2, "0")}
                  </span>
                ))}
              </div>
            </div>
          </Portrait>
        </div>
      )}

      {/* Events — timeline: circular icon + connector line, details beside it. */}
      <section className="relative w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${A}/events-head-v4.webp`} alt="" className="block w-full" loading="lazy" />
        <div
          className="px-[7%] pb-6 pt-2"
          style={{
            backgroundImage: `url(${A}/paper.webp)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {events.map((ev, i) => {
            const last = i === events.length - 1;
            const venue = ev.venue || data.venue?.name;
            const mapUrl = ev.venueMapUrl || data.venue?.mapsUrl;
            return (
              <div key={i} className="flex gap-4">
                {/* Icon + dotted connector */}
                <div className="flex w-20 shrink-0 flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${A}/event-icon-${iconFor(ev.title)}.webp`}
                    alt=""
                    className="w-20"
                    loading="lazy"
                  />
                  {!last && (
                    <div className="mt-1 w-px flex-1 border-l border-dotted border-[#a9772c]/50" />
                  )}
                </div>
                {/* Details */}
                <div
                  className={`flex-1 pt-2 text-left ${
                    last ? "pb-2" : "border-b border-[#a9772c]/20 pb-6"
                  }`}
                >
                  <p className={`text-3xl leading-tight ${SCRIPT}`} style={{ color: MAROON }}>
                    <StyledText s={fs(`mainEvents.${i}.title`)}>{ev.title}</StyledText>
                  </p>
                  <div className="mt-2 flex items-start gap-2">
                    <CalIcon />
                    <p className={`text-sm ${SERIF}`} style={{ color: BROWN }}>
                      {ev.date}
                      {ev.time ? ` · ${ev.time}` : ""}
                    </p>
                  </div>
                  {venue && (
                    <div className="mt-1 flex items-start gap-2">
                      <PinIcon />
                      <p className={`text-sm leading-snug ${SERIF}`} style={{ color: BROWN }}>
                        {venue}
                      </p>
                    </div>
                  )}
                  {mapUrl && (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-3 inline-flex items-center gap-1 rounded-full border border-[#a9772c]/60 px-3 py-1 text-[0.72rem] font-semibold ${SERIF}`}
                      style={{ color: MAROON }}
                    >
                      <PinIcon cls="h-3 w-3" /> Get Directions ›
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Venue — name, address and a Google Maps link, before the RSVP section. */}
      {s.venue !== false && (data.venue?.name || data.venue?.address) && (
        <ParchmentPanel title="Venue">
          {data.venue?.name && (
            <p className={`text-3xl ${SCRIPT}`} style={{ color: MAROON }}>
              {withLineBreaks(data.venue.name)}
            </p>
          )}
          {data.venue?.address && (
            <p className={`mt-2 text-sm leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
              {withLineBreaks(data.venue.address)}
            </p>
          )}
          {(data.venue?.mapsUrl || "").trim() && (
            <a
              href={data.venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex items-center gap-1 rounded-full border border-[#a9772c]/60 px-4 py-1.5 text-[0.72rem] font-semibold ${SERIF}`}
              style={{ color: MAROON }}
            >
              <PinIcon cls="h-3 w-3" /> View on Google Maps ›
            </a>
          )}
        </ParchmentPanel>
      )}

      {/* Dress code + logistics on plain parchment */}
      {s.dressCode && (data.dressCode?.women || data.dressCode?.men) && (
        <ParchmentPanel title="Dress Code">
          {data.dressCode?.women && (
            <p className={`text-sm ${SERIF}`} style={{ color: BROWN }}>
              <span style={{ color: MAROON }}>Women:</span> {data.dressCode.women}
            </p>
          )}
          {data.dressCode?.men && (
            <p className={`text-sm ${SERIF}`} style={{ color: BROWN }}>
              <span style={{ color: MAROON }}>Men:</span> {data.dressCode.men}
            </p>
          )}
        </ParchmentPanel>
      )}
      {s.preEvents && (data.preEvents?.length ?? 0) > 0 && (
        <ParchmentPanel title="Pre-Wedding Events">
          {data.preEvents.map((ev, i) => (
            <div key={i} className="mb-3">
              <p className={`text-2xl ${SCRIPT}`} style={{ color: MAROON }}>{ev.title}</p>
              <p className={`text-xs ${SERIF}`} style={{ color: BROWN }}>
                {ev.date}
                {ev.time ? ` · ${ev.time}` : ""}
              </p>
              {ev.location && (
                <p className={`text-xs ${SERIF}`} style={{ color: BROWN }}>{ev.location}</p>
              )}
            </div>
          ))}
        </ParchmentPanel>
      )}
      {s.transportation && (data.transportation || "").trim() && (
        <ParchmentPanel title="Transportation">
          <p className={`text-sm leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            {withLineBreaks(data.transportation)}
          </p>
        </ParchmentPanel>
      )}
      {s.accommodation && (data.accommodation || "").trim() && (
        <ParchmentPanel title="Accommodation">
          <p className={`text-sm leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            {withLineBreaks(data.accommodation)}
          </p>
        </ParchmentPanel>
      )}
      {s.gifts && (data.gifts || "").trim() && (
        <ParchmentPanel title="Gifts">
          <p className={`text-sm leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            {withLineBreaks(data.gifts)}
          </p>
        </ParchmentPanel>
      )}

      {/* RSVP — the background art already bakes the "RSVP" title, the subtitle
          and the two field boxes, so we don't re-render them. We only overlay the
          live form on a clean parchment panel that covers the baked boxes. */}
      {s.rsvp && !data.hideRsvpForm && (
        <Portrait src={`${A}/rsvp.webp`}>
          <At top="33%" px="7%">
            <div className="min-h-[250px] rounded-2xl border border-[#a9772c]/30 bg-[#f6ecd6]/95 p-5 shadow-[0_10px_30px_rgba(122,31,43,0.12)]">
              <RsvpForm invitationId={invitationId} interactive={interactive} variant="light" />
            </div>
          </At>
        </Portrait>
      )}

      {/* Thank you — the art has a top-right hanging lamp (to ~30%) and two baked
          dividers (lotus ~35%, diamond ~49%). Content sits below the lamp, framed
          by the dividers: heading above the lotus, message between, sign-off below. */}
      <Portrait src={`${A}/thanks.webp`}>
        {/* Heading — above the baked lotus divider */}
        <At top="26%" px="14%">
          {(data.footerEyebrow || "").trim() && (
            <p className={`mb-1 text-[0.7rem] uppercase tracking-[0.3em] ${SERIF}`} style={{ color: GOLD }}>
              <StyledText s={fs("footerEyebrow")}>{data.footerEyebrow}</StyledText>
            </p>
          )}
          <p className={`text-6xl ${SCRIPT}`} style={{ color: MAROON }}>
            <StyledText s={fs("footerHeading")}>{data.footerHeading || "Thank You"}</StyledText>
          </p>
        </At>
        {/* Message — between the lotus and diamond dividers */}
        <At top="39%" px="16%">
          <p className={`text-sm italic leading-relaxed ${SERIF}`} style={{ color: BROWN }}>
            <StyledText s={fs("closingMessage")}>
              {data.closingMessage ||
                "Thank you for being part of our special celebration and making our beginning even more beautiful."}
            </StyledText>
          </p>
          {(data.footerSecondary || "").trim() && (
            <p className={`mt-3 text-sm italic leading-relaxed ${SERIF}`} style={{ color: GOLD }}>
              <StyledText s={fs("footerSecondary")}>{withLineBreaks(data.footerSecondary)}</StyledText>
            </p>
          )}
        </At>
        {/* Sign-off — below the baked diamond divider */}
        <At top="53%" px="14%">
          <p className={`text-lg italic ${SCRIPT}`} style={{ color: GOLD }}>
            Sharing the happiness
          </p>
          {!data.footerHideNames && (
            <p className={`mt-1 text-lg ${SERIF}`} style={{ color: MAROON }}>
              <StyledText s={fs(firstKey)}>{first.name}</StyledText> &amp;{" "}
              <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </p>
          )}
          {(data.footerNote || "").trim() && (
            <p className={`mt-3 text-xs italic ${SERIF}`} style={{ color: BROWN }}>
              <StyledText s={fs("footerNote")}>{withLineBreaks(data.footerNote)}</StyledText>
            </p>
          )}
        </At>
      </Portrait>

      {/* ===================== COVER OVERLAY ===================== */}
      {!open && (
        <button
          onClick={openInvite}
          className="fixed inset-y-0 left-1/2 z-[60] w-full max-w-[30rem] -translate-x-1/2"
          aria-label="Open invitation"
          style={{ backgroundColor: "#f3e7cf" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${A}/cover-v3.webp`}
            alt=""
            className="h-full w-full object-cover"
          />
          {/* Couple names with a live "&" between them (the baked "&" was
              removed from cover-v3.webp). */}
          <span
            className={`absolute left-1/2 top-[31%] w-[80%] text-center text-5xl leading-none ${SCRIPT}`}
            style={{ color: MAROON, transform: "translateX(calc(-50% + 1.25%))" }}
          >
            <StyledText s={fs(firstKey)}>{first.name}</StyledText>
          </span>
          <span
            className={`absolute left-1/2 top-[40%] w-[80%] text-center text-3xl leading-none ${SCRIPT}`}
            style={{ color: GOLD, transform: "translateX(calc(-50% + 1.25%))" }}
          >
            &amp;
          </span>
          <span
            className={`absolute left-1/2 top-[46.5%] w-[80%] text-center text-5xl leading-none ${SCRIPT}`}
            style={{ color: MAROON, transform: "translateX(calc(-50% + 1.25%))" }}
          >
            <StyledText s={fs(secondKey)}>{second.name}</StyledText>
          </span>
          <span
            className={`absolute bottom-[8%] left-1/2 -translate-x-1/2 rounded-full px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.3em] text-[#f3e7cf] shadow-lg ${SERIF}`}
            style={{ backgroundColor: MAROON }}
          >
            <StyledText s={fs("coverText")}>{data.coverText || "Tap to Open"}</StyledText>
          </span>
          {(data.coverSubtext || "").trim() && (
            <span
              className={`absolute bottom-[4%] left-1/2 -translate-x-1/2 text-[0.7rem] italic ${SERIF}`}
              style={{ color: MAROON }}
            >
              <StyledText s={fs("coverSubtext")}>{data.coverSubtext}</StyledText>
            </span>
          )}
        </button>
      )}
    </div>
  );
}

function CalIcon({ cls = "h-4 w-4" }: { cls?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`mt-0.5 shrink-0 ${cls}`} fill="none" stroke={GOLD} strokeWidth="1.6" aria-hidden>
      <rect x="3" y="4.5" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 2.5v4M16 2.5v4" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon({ cls = "h-4 w-4" }: { cls?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`mt-0.5 shrink-0 ${cls}`} fill={GOLD} aria-hidden>
      <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </svg>
  );
}

/** Plain parchment section for text-only content (dress code, logistics, …). */
function ParchmentPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="w-full px-[14%] py-12 text-center" style={{ backgroundColor: "#f3e7cf" }}>
      <p className={label} style={{ color: MAROON }}>
        {title}
      </p>
      <div className="mt-4 space-y-1">{children}</div>
    </section>
  );
}
