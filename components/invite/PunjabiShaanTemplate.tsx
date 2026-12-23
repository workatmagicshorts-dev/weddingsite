"use client";

import { useState } from "react";
import type { InvitationData } from "@/lib/types";
import { Countdown } from "./Countdown";
import { ScratchToReveal } from "./ScratchToReveal";
import { RsvpForm } from "./RsvpForm";
import { MusicToggle } from "./MusicToggle";
import { PageBgLayer, sectionImgStyle } from "./PageBg";
import { withLineBreaks } from "./StyledText";

const T = {
  en: {
    tap: "Tap to Celebrate",
    married: "We're getting married",
    scroll: "Scroll",
    scratch: "Scratch to Reveal",
    saveDate: "SAVE THE DATE",
    counting: "Counting Down to the Baraat",
    timeline: "Program",
    venue: "Venue",
    viewMaps: "View on Google Maps",
    dressCode: "Dress Code",
    women: "Women",
    men: "Men",
    preEvents: "Pre-Wedding Celebrations",
    transport: "Transportation",
    accommodation: "Accommodation",
    gifts: "Shagun & Gifts",
    rsvp: "Will You Join Us?",
    celebrate: "Let's dance the night away together! 🥁",
    createYours: "Create your own Invitation on Gathbandhan",
    toggle: "ਪੰਜਾਬੀ",
  },
  pa: {
    tap: "ਜਸ਼ਨ ਲਈ ਛੂਹੋ",
    married: "ਅਸੀਂ ਵਿਆਹ ਕਰਵਾ ਰਹੇ ਹਾਂ",
    scroll: "ਹੇਠਾਂ",
    scratch: "ਖੁਰਚ ਕੇ ਵੇਖੋ",
    saveDate: "ਤਾਰੀਖ ਯਾਦ ਰੱਖੋ",
    counting: "ਬਰਾਤ ਦੀ ਉਲਟੀ ਗਿਣਤੀ",
    timeline: "ਪ੍ਰੋਗਰਾਮ",
    venue: "ਸਥਾਨ",
    viewMaps: "ਨਕਸ਼ੇ 'ਤੇ ਵੇਖੋ",
    dressCode: "ਪਹਿਰਾਵਾ",
    women: "ਔਰਤਾਂ",
    men: "ਮਰਦ",
    preEvents: "ਵਿਆਹ ਤੋਂ ਪਹਿਲਾਂ ਦੇ ਸਮਾਗਮ",
    transport: "ਆਵਾਜਾਈ",
    accommodation: "ਰਿਹਾਇਸ਼",
    gifts: "ਸ਼ਗਨ ਤੇ ਤੋਹਫ਼ੇ",
    rsvp: "ਕੀ ਤੁਸੀਂ ਆਓਗੇ?",
    celebrate: "ਆਓ ਰਲ ਕੇ ਨੱਚੀਏ! 🥁",
    createYours: "ਆਪਣਾ ਸੱਦਾ ਬਣਾਓ — Gathbandhan",
    toggle: "English",
  },
};

function fmt(eventDate: string) {
  const d = new Date(eventDate);
  if (isNaN(d.getTime())) return { date: eventDate, day: "", time: "" };
  return {
    date: d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    day: d.toLocaleDateString("en-US", { weekday: "long" }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

// Deterministic pseudo-random (avoids SSR hydration mismatch).
const rnd = (i: number, salt: number) =>
  ((i * 9301 + salt * 49297) % 233280) / 233280;

export function PunjabiShaanTemplate({
  data,
  invitationId,
  interactive = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
}) {
  const [lang] = useState<"en" | "pa">("en");
  const [opened, setOpened] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const t = T[lang];
  const when = fmt(data.eventDate);
  const s = data.sections;

  function open() {
    setConfetti(true);
    setOpened(true);
    setTimeout(() => setConfetti(false), 3000);
  }

  const bg = data.backgrounds ?? {};

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden font-festive text-maroon ${bg.body ? "bg-transparent" : "bg-festive-cream"}`}
    >
      <PageBgLayer url={bg.body} scrim="rgba(109,16,40,0.35)" />
      <MusicToggle src={data.backgroundMusic} />
      <PetalField />
      {confetti && <Confetti />}

      {/* ---------- Cover ---------- */}
      {!opened && (
        <button
          onClick={open}
          className="animate-gradient fixed inset-0 z-[60] flex items-center justify-center bg-gradient-to-br from-saffron via-fuchsia to-royal"
          aria-label="Open invitation"
        >
          <PetalField />
          <div className="animate-pop relative flex flex-col items-center gap-5 px-8 text-center">
            <span className="animate-dhol text-7xl drop-shadow-lg">🥁</span>
            <h1 className="font-festive text-5xl font-extrabold text-festive-cream drop-shadow sm:text-6xl">
              {data.groom.name} <span className="text-marigold">×</span>{" "}
              {data.bride.name}
            </h1>
            <span className="rounded-full border-2 border-festive-gold bg-maroon/40 px-8 py-3 text-sm font-bold uppercase tracking-[0.2em] text-festive-cream backdrop-blur">
              {t.tap} ✨
            </span>
          </div>
        </button>
      )}

      {/* ---------- Hero ---------- */}
      <section
        className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24 text-center ${bg.hero ? "" : "animate-gradient bg-gradient-to-br from-saffron via-fuchsia to-magenta"}`}
        style={sectionImgStyle(bg.hero, "rgba(109,16,40,0.3)")}
      >
        <Toran />
        {data.heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        )}
        <PetalField />
        <div className="animate-pop relative z-10">
          <span className="animate-dhol mb-3 inline-block text-5xl">🥁</span>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-festive-cream/90">
            {t.married}
          </p>
          <h1 className="font-festive text-6xl font-extrabold leading-tight text-festive-cream drop-shadow-lg sm:text-8xl">
            {data.groom.name}
          </h1>
          <PersonMeta person={data.groom} />
          <p className="my-3 text-5xl font-bold text-marigold drop-shadow">✦</p>
          <h1 className="font-festive text-6xl font-extrabold leading-tight text-festive-cream drop-shadow-lg sm:text-8xl">
            {data.bride.name}
          </h1>
          <PersonMeta person={data.bride} />
        </div>
        <div className="animate-dhol absolute bottom-6 z-10 flex flex-col items-center text-festive-cream">
          <span className="text-[10px] font-semibold uppercase tracking-[0.3em]">
            {t.scroll}
          </span>
          <span className="text-xl">⌄</span>
        </div>
      </section>

      {/* ---------- Welcome ---------- */}
      <Section bg="bg-maroon" tone="light">
        <p className="mx-auto max-w-2xl text-center text-2xl leading-relaxed text-festive-cream/95">
          <span className="text-marigold">❁</span> {data.welcomeMessage}{" "}
          <span className="text-marigold">❁</span>
        </p>
      </Section>

      {/* ---------- Scratch ---------- */}
      {s.scratch && (
        <Section bg="phulkari" tone="dark">
          <Heading tone="dark">{t.scratch}</Heading>
          <ScratchToReveal
            variant="festive"
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
          />
        </Section>
      )}

      {/* ---------- Countdown ---------- */}
      {s.countdown && (
        <Section
          bg="animate-gradient bg-gradient-to-br from-royal via-magenta to-maroon"
          tone="light"
        >
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.3em] text-marigold">
            {t.saveDate}
          </p>
          <Heading tone="light">{t.counting}</Heading>
          <Countdown eventDate={data.eventDate} variant="festive" />
        </Section>
      )}

      {/* ---------- Timeline ---------- */}
      <Section bg="phulkari" tone="dark">
        <Heading tone="dark">{t.timeline}</Heading>
        <div className="mx-auto grid max-w-2xl gap-5 sm:grid-cols-2">
          {data.mainEvents.map((ev, i) => {
            const accents = [
              "from-saffron to-fuchsia",
              "from-fuchsia to-royal",
              "from-royal to-magenta",
              "from-magenta to-saffron",
            ];
            return (
              <div
                key={i}
                className="festive-card-hover overflow-hidden rounded-2xl border-2 border-festive-gold/40 bg-white"
              >
                <div
                  className={`bg-gradient-to-r ${accents[i % accents.length]} px-4 py-2 text-center text-xs font-bold uppercase tracking-widest text-white`}
                >
                  {ev.day} · {ev.date}
                </div>
                <div className="p-5 text-center">
                  {ev.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ev.image} alt={ev.title} className="mb-3 h-40 w-full rounded-xl object-cover" />
                  )}
                  <p className="text-2xl font-extrabold text-maroon">{ev.time}</p>
                  <p className="text-xl font-bold text-fuchsia">{ev.title}</p>
                  {ev.note && (
                    <p className="mt-1 text-sm text-maroon/70">{ev.note}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ---------- Venue ---------- */}
      {s.venue !== false && (
        <Section
          bg="animate-gradient bg-gradient-to-br from-fuchsia to-magenta"
          tone="light"
        >
          <Heading tone="light">{t.venue}</Heading>
          <div className="text-center">
            <p className="text-4xl font-extrabold text-festive-cream drop-shadow">
              {data.venue.name}
            </p>
            <p className="mt-2 text-festive-cream/85">{data.venue.address}</p>
            {data.venue.mapsUrl && (
              <a
                href={data.venue.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-block rounded-full bg-marigold px-7 py-2.5 text-sm font-bold text-maroon shadow-lg transition hover:brightness-110"
              >
                📍 {t.viewMaps}
              </a>
            )}
          </div>
        </Section>
      )}

      {/* ---------- Dress code ---------- */}
      {s.dressCode && (
        <Section bg="bg-royal" tone="light">
          <Heading tone="light">{t.dressCode}</Heading>
          <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2">
            <FestiveCard emoji="👗" title={t.women} body={data.dressCode.women} />
            <FestiveCard emoji="🕺" title={t.men} body={data.dressCode.men} />
          </div>
        </Section>
      )}

      {/* ---------- Pre-wedding ---------- */}
      {s.preEvents && data.preEvents.length > 0 && (
        <Section
          bg="animate-gradient bg-gradient-to-br from-marigold via-saffron to-fuchsia"
          tone="dark"
        >
          <Heading tone="dark">{t.preEvents}</Heading>
          <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
            {data.preEvents.map((ev, i) => {
              const emojis = ["🌿", "💛", "🎶", "💃", "🪩"];
              return (
                <div
                  key={i}
                  className="festive-card-hover rounded-2xl border-2 border-maroon/20 bg-white/90 p-5 text-center"
                >
                  <span className="text-4xl">{emojis[i % emojis.length]}</span>
                  <p className="mt-2 text-2xl font-extrabold text-fuchsia">
                    {ev.title}
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-maroon/60">
                    {ev.date} · {ev.time}
                  </p>
                  <p className="mt-1 text-sm text-maroon/80">{ev.location}</p>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {/* ---------- Logistics (each a distinct background) ---------- */}
      {s.transportation && (
        <Section bg="bg-royal" tone="light">
          <Heading tone="light">{t.transport}</Heading>
          <Paragraph tone="light">{data.transportation}</Paragraph>
        </Section>
      )}
      {s.accommodation && (
        <Section bg="bg-maroon" tone="light">
          <Heading tone="light">{t.accommodation}</Heading>
          <Paragraph tone="light">{data.accommodation}</Paragraph>
        </Section>
      )}
      {s.gifts && (
        <Section
          bg="animate-gradient bg-gradient-to-br from-fuchsia to-saffron"
          tone="light"
        >
          <Heading tone="light">{t.gifts}</Heading>
          <Paragraph tone="light">{data.gifts}</Paragraph>
        </Section>
      )}

      {/* ---------- RSVP ---------- */}
      {s.rsvp && (
        <Section bg="bg-magenta" tone="light">
          <Heading tone="light">{t.rsvp}</Heading>
          <div className="mx-auto max-w-md">
            <RsvpForm
              invitationId={invitationId}
              interactive={interactive}
              variant="festive"
            />
          </div>
        </Section>
      )}

      {/* ---------- Footer ---------- */}
      <footer
        className={`relative overflow-hidden py-14 text-center text-festive-cream ${bg.footer ? "" : "bg-maroon"}`}
        style={sectionImgStyle(bg.footer, "rgba(109,16,40,0.6)")}
      >
        <PetalField />
        <span className="animate-dhol inline-block text-4xl">🥁</span>
        <p className="mt-3 text-xl text-festive-cream/90">{t.celebrate}</p>
        <p className="mt-2 font-festive text-5xl font-extrabold text-marigold drop-shadow">
          {data.groom.name} &amp; {data.bride.name}
        </p>
        <a
          href="/"
          className="mt-8 inline-block text-xs font-semibold uppercase tracking-[0.25em] text-festive-cream/70 hover:text-festive-cream"
        >
          {t.createYours}
        </a>
        <Ticker />
      </footer>
    </div>
  );
}

/* ----------------------------- pieces ----------------------------- */

function PersonMeta({ person }: { person: InvitationData["groom"] }) {
  return (
    <div className="mt-1 text-base font-medium text-festive-cream/85">
      {person.parents && <p>{withLineBreaks(person.parents)}</p>}
      {person.education && <p>{withLineBreaks(person.education)}</p>}
      {person.profession && <p>{withLineBreaks(person.profession)}</p>}
    </div>
  );
}

function Section({
  children,
  bg,
}: {
  children: React.ReactNode;
  bg: string;
  tone?: "light" | "dark";
}) {
  return (
    <section className={`relative px-6 py-16 ${bg}`}>
      <div className="mx-auto max-w-3xl">{children}</div>
    </section>
  );
}

function Heading({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "light" | "dark";
}) {
  return (
    <div className="mb-8 text-center">
      <h2
        className={`font-festive text-4xl font-extrabold ${
          tone === "light" ? "text-festive-cream drop-shadow" : "text-maroon"
        }`}
      >
        {children}
      </h2>
      <div className="mx-auto mt-3 flex items-center justify-center gap-2">
        <span className="h-1 w-10 rounded-full bg-marigold" />
        <span className="text-fuchsia">✦</span>
        <span className="h-1 w-10 rounded-full bg-marigold" />
      </div>
    </div>
  );
}

function Paragraph({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "light" | "dark";
}) {
  return (
    <p
      className={`mx-auto max-w-xl text-center text-lg leading-relaxed ${
        tone === "light" ? "text-festive-cream/90" : "text-maroon/80"
      }`}
    >
      {children}
    </p>
  );
}

function FestiveCard({
  emoji,
  title,
  body,
}: {
  emoji: string;
  title: string;
  body: string;
}) {
  return (
    <div className="festive-card-hover rounded-2xl border-2 border-festive-gold/40 bg-white p-5 text-center">
      <span className="text-4xl">{emoji}</span>
      <p className="mt-2 text-2xl font-extrabold text-fuchsia">{title}</p>
      <p className="mt-1 text-sm text-maroon/80">{body}</p>
    </div>
  );
}

/** Marigold petals drifting down, scattered across the viewport. */
function PetalField() {
  const flowers = ["🌼", "🌺", "🏵️", "💛"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="animate-petal absolute text-xl"
          style={{
            left: `${Math.round(rnd(i, 1) * 100)}%`,
            animationDuration: `${8 + Math.round(rnd(i, 2) * 9)}s`,
            animationDelay: `${Math.round(rnd(i, 3) * 8)}s`,
            fontSize: `${14 + Math.round(rnd(i, 4) * 16)}px`,
          }}
        >
          {flowers[i % flowers.length]}
        </span>
      ))}
    </div>
  );
}

/** One-shot confetti burst when the invitation opens. */
function Confetti() {
  const colors = ["#f7a60b", "#d6246e", "#1e3a8a", "#f0c040", "#ff6b00", "#fff6e2"];
  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" aria-hidden>
      {Array.from({ length: 60 }).map((_, i) => (
        <span
          key={i}
          className="animate-confetti absolute top-0 block h-3 w-2 rounded-sm"
          style={{
            left: `${Math.round(rnd(i, 5) * 100)}%`,
            backgroundColor: colors[i % colors.length],
            animationDuration: `${2 + rnd(i, 6) * 2}s`,
            animationDelay: `${rnd(i, 7) * 0.8}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Swaying marigold garland (toran) across the top of the hero. */
function Toran() {
  return (
    <div className="absolute left-0 top-0 z-10 flex w-full justify-between px-2" aria-hidden>
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="animate-sway origin-top text-2xl"
          style={{ animationDelay: `${(i % 6) * 0.2}s` }}
        >
          {i % 2 === 0 ? "🌼" : "🍃"}
        </span>
      ))}
    </div>
  );
}

function Ticker() {
  const items = Array.from({ length: 14 }, (_, i) => i);
  return (
    <div className="mt-10 overflow-hidden">
      <div className="animate-ticker flex w-max gap-8 opacity-60">
        {items.concat(items).map((n, i) => (
          <span key={i} className="font-festive text-xl font-bold text-marigold">
            ਵਿਆਹ · Gathbandhan · 🥁
          </span>
        ))}
      </div>
    </div>
  );
}
