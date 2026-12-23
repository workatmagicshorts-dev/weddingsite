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
    scratch: "Scratch to Reveal",
    saveDate: "SAVE THE DATE",
    counting: "Counting Down to Forever",
    timeline: "Program Timeline",
    venue: "Venue",
    viewMaps: "View on Google Maps",
    dressCode: "Dress Code",
    women: "Women",
    men: "Men",
    preEvents: "Pre-Wedding Events",
    transport: "Transportation",
    accommodation: "Accommodation",
    gifts: "Gifts",
    rsvp: "RSVP",
    celebrate: "We can't wait to celebrate with you!",
    createYours: "Create your own Invitation on Gathbandhan",
    toggle: "العربية",
  },
  ar: {
    scratch: "اكشط للكشف",
    saveDate: "احفظ التاريخ",
    counting: "العد التنازلي للأبد",
    timeline: "برنامج الحفل",
    venue: "المكان",
    viewMaps: "عرض على خرائط جوجل",
    dressCode: "قواعد اللباس",
    women: "النساء",
    men: "الرجال",
    preEvents: "فعاليات ما قبل الزفاف",
    transport: "النقل",
    accommodation: "الإقامة",
    gifts: "الهدايا",
    rsvp: "تأكيد الحضور",
    celebrate: "لا يسعنا الانتظار للاحتفال معكم!",
    createYours: "أنشئ دعوتك على Gathbandhan",
    toggle: "English",
  },
};

function fmt(eventDate: string) {
  const d = new Date(eventDate);
  if (isNaN(d.getTime()))
    return { date: eventDate, day: "", time: "" };
  return {
    date: d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    day: d.toLocaleDateString("en-US", { weekday: "long" }),
    time: d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}

export function RoyalGraceTemplate({
  data,
  invitationId,
  interactive = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
}) {
  const [lang] = useState<"en" | "ar">(data.language || "en");
  const [opened, setOpened] = useState(false);
  const t = T[lang];
  const when = fmt(data.eventDate);
  const s = data.sections;

  const bg = data.backgrounds ?? {};

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`relative min-h-screen text-gold-soft ${bg.body ? "bg-transparent" : "bg-emerald"}`}
    >
      {/* ---- Door reveal overlay ---- */}
      {!opened && (
        <div className="fixed inset-0 z-[60] flex">
          <div className="flex-1 border-r border-gold/30 bg-gradient-to-br from-emerald to-emerald-light" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-gold-soft/70">
              Gathbandhan Royal
            </p>
            <h1 className="font-display text-5xl font-semibold text-gold-soft sm:text-6xl">
              {data.groom.name} <span className="gold-text">&amp;</span>{" "}
              {data.bride.name}
            </h1>
            <button
              onClick={() => setOpened(true)}
              className="rounded-full border border-gold/50 bg-emerald px-8 py-3 text-sm uppercase tracking-widest text-gold-soft transition hover:bg-emerald-light"
            >
              Open Invitation
            </button>
          </div>
          <div className="flex-1 bg-gradient-to-bl from-emerald to-emerald-light" />
        </div>
      )}

      <PageBgLayer url={bg.body} scrim="rgba(11,61,46,0.6)" />
      <MusicToggle src={data.backgroundMusic} />

      {/* ---- Hero ---- */}
      <section
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-20 text-center"
        style={sectionImgStyle(bg.hero, "rgba(11,61,46,0.45)")}
      >
        {data.heroImage && !bg.hero && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald/60 via-emerald/40 to-emerald" />
        <div className="relative animate-fade-up">
          <p className="mb-6 text-sm uppercase tracking-[0.3em] text-gold-soft/70">
            {data.heading}
          </p>
          <h1 className="font-display text-6xl font-semibold text-gold-soft sm:text-7xl">
            {data.groom.name}
          </h1>
          <PersonMeta person={data.groom} />
          <p className="my-4 font-display text-4xl gold-text">&amp;</p>
          <h1 className="font-display text-6xl font-semibold text-gold-soft sm:text-7xl">
            {data.bride.name}
          </h1>
          <PersonMeta person={data.bride} />
        </div>
      </section>

      {/* ---- Welcome ---- */}
      <Section>
        <p className="mx-auto max-w-2xl text-center font-display text-2xl leading-relaxed text-gold-soft/90">
          {data.welcomeMessage}
        </p>
      </Section>

      {/* ---- Scratch ---- */}
      {s.scratch && (
        <Section>
          <Heading>{t.scratch}</Heading>
          <ScratchToReveal
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
          />
        </Section>
      )}

      {/* ---- Countdown ---- */}
      {s.countdown && (
        <Section>
          <p className="mb-2 text-center text-xs uppercase tracking-[0.3em] text-gold-soft/70">
            {t.saveDate}
          </p>
          <Heading>{t.counting}</Heading>
          <Countdown eventDate={data.eventDate} />
        </Section>
      )}

      {/* ---- Timeline ---- */}
      <Section>
        <Heading>{t.timeline}</Heading>
        <div className="mx-auto max-w-xl space-y-5">
          {data.mainEvents.map((ev, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-gold/30 bg-emerald-light/30 p-5 text-center"
            >
              {ev.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ev.image} alt={ev.title} className="mx-auto mb-3 h-40 w-full rounded-xl object-cover" />
              )}
              <p className="text-xs uppercase tracking-widest text-gold-soft/60">
                {ev.day} · {ev.date}
              </p>
              <p className="mt-1 font-display text-2xl text-gold-soft">
                {ev.time}
              </p>
              <p className="font-display text-xl text-gold">{ev.title}</p>
              {ev.note && (
                <p className="mt-1 text-sm text-gold-soft/70">{ev.note}</p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* ---- Venue ---- */}
      {s.venue !== false && (
        <Section>
          <Heading>{t.venue}</Heading>
          <div className="text-center">
            <p className="font-display text-3xl text-gold-soft">
              {data.venue.name}
            </p>
            <p className="mt-1 text-gold-soft/70">{data.venue.address}</p>
            {data.venue.mapsUrl && (
              <a
                href={data.venue.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full border border-gold/50 px-6 py-2 text-sm text-gold-soft hover:bg-emerald-light"
              >
                📍 {t.viewMaps}
              </a>
            )}
          </div>
        </Section>
      )}

      {/* ---- Dress code ---- */}
      {s.dressCode && (
        <Section>
          <Heading>{t.dressCode}</Heading>
          <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2">
            <Card title={t.women} body={data.dressCode.women} />
            <Card title={t.men} body={data.dressCode.men} />
          </div>
        </Section>
      )}

      {/* ---- Pre-wedding ---- */}
      {s.preEvents && data.preEvents.length > 0 && (
        <Section>
          <Heading>{t.preEvents}</Heading>
          <div className="mx-auto max-w-xl space-y-4">
            {data.preEvents.map((ev, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gold/30 bg-emerald-light/30 p-5 text-center"
              >
                <p className="text-xs uppercase tracking-widest text-gold-soft/60">
                  {ev.date} · {ev.time}
                </p>
                <p className="mt-1 font-display text-2xl text-gold">
                  {ev.title}
                </p>
                <p className="text-sm text-gold-soft/70">{ev.location}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ---- Logistics ---- */}
      {s.transportation && (
        <Section>
          <Heading>{t.transport}</Heading>
          <Paragraph>{data.transportation}</Paragraph>
        </Section>
      )}
      {s.accommodation && (
        <Section>
          <Heading>{t.accommodation}</Heading>
          <Paragraph>{data.accommodation}</Paragraph>
        </Section>
      )}
      {s.gifts && (
        <Section>
          <Heading>{t.gifts}</Heading>
          <Paragraph>{data.gifts}</Paragraph>
        </Section>
      )}

      {/* ---- RSVP ---- */}
      {s.rsvp && (
        <Section>
          <Heading>{t.rsvp}</Heading>
          <div className="mx-auto max-w-md">
            <RsvpForm invitationId={invitationId} interactive={interactive} />
          </div>
        </Section>
      )}

      {/* ---- Footer ---- */}
      <footer
        className="relative overflow-hidden border-t border-gold/20 py-14 text-center"
        style={sectionImgStyle(bg.footer, "rgba(11,61,46,0.6)")}
      >
        <p className="font-display text-xl text-gold-soft/80">{t.celebrate}</p>
        <p className="mt-4 font-display text-4xl gold-text">
          {data.groom.name} &amp; {data.bride.name}
        </p>
        <a
          href="/"
          className="mt-8 inline-block text-xs uppercase tracking-widest text-gold-soft/50 hover:text-gold-soft"
        >
          {t.createYours}
        </a>
      </footer>
    </div>
  );
}

function PersonMeta({
  person,
}: {
  person: InvitationData["groom"];
}) {
  return (
    <div className="mt-1 text-sm text-gold-soft/70">
      {person.parents && <p>{withLineBreaks(person.parents)}</p>}
      {person.education && <p>{withLineBreaks(person.education)}</p>}
      {person.profession && <p>{withLineBreaks(person.profession)}</p>}
    </div>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return (
    <section className="px-4 py-14">
      <div className="mx-auto max-w-3xl">{children}</div>
    </section>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-8 text-center font-display text-4xl font-semibold text-gold-soft">
      {children}
    </h2>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="mx-auto max-w-xl text-center leading-relaxed text-gold-soft/80">
      {children}
    </p>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-gold/30 bg-emerald-light/30 p-5 text-center">
      <p className="font-display text-xl text-gold">{title}</p>
      <p className="mt-2 text-sm text-gold-soft/80">{body}</p>
    </div>
  );
}
