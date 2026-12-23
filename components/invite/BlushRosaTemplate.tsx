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
    tap: "Open Invitation",
    married: "We're getting married",
    scroll: "Scroll",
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
    tap: "افتح الدعوة",
    married: "سنتزوج",
    scroll: "مرر",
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

export function BlushRosaTemplate({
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
      className={`relative min-h-screen text-forest ${bg.body ? "bg-transparent" : "bg-[#3a2b3a]"}`}
    >
      <PageBgLayer url={bg.body} scrim="rgba(58,43,58,0.55)" />
      <MusicToggle src={data.backgroundMusic} />

      {/* ---------- Cover ---------- */}
      {!opened && (
        <button
          onClick={() => setOpened(true)}
          className={`fixed inset-0 z-[60] flex items-center justify-center px-6 ${bg.body ? "" : "bg-[#3a2b3a]"}`}
          style={sectionImgStyle(bg.body, "rgba(58,43,58,0.55)")}
          aria-label="Open invitation"
        >
          <div className="rose-frame mx-auto flex min-h-[70vh] w-full max-w-lg flex-col items-center justify-center p-10 text-center">
            <p className="text-2xl text-heritage-gold">❦</p>
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-sage-deep">
              {t.married}
            </p>
            <h1 className="mt-3 font-script text-6xl text-forest">
              {data.groom.name}
            </h1>
            <p className="font-script text-3xl text-heritage-gold">&amp;</p>
            <h1 className="font-script text-6xl text-forest">{data.bride.name}</h1>
            <span className="mt-6 rounded-full bg-forest px-7 py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#fdf7ee]">
              {t.tap}
            </span>
          </div>
        </button>
      )}

      {/* ---------- Hero (soft blush, full-bleed) ---------- */}
      <section
        className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24 text-center ${bg.hero ? "" : "bg-gradient-to-b from-[#f6e2e7] via-[#faf0e6] to-[#efd9c0]"}`}
        style={sectionImgStyle(bg.hero, "rgba(246,226,231,0.3)")}
      >
        {data.heroImage && !bg.hero && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="animate-fade-up relative z-10">
          <p className="mb-2 text-3xl text-[#c98a94]">❦</p>
          <p className="mb-4 text-sm uppercase tracking-[0.3em] text-sage-deep">
            {t.married}
          </p>
          <h1 className="font-script text-7xl leading-none text-forest sm:text-8xl">
            {data.groom.name}
          </h1>
          <PersonMeta person={data.groom} />
          <p className="my-3 font-script text-5xl text-[#c98a94]">&amp;</p>
          <h1 className="font-script text-7xl leading-none text-forest sm:text-8xl">
            {data.bride.name}
          </h1>
          <PersonMeta person={data.bride} />
        </div>
        <div className="animate-bob absolute bottom-6 z-10 flex flex-col items-center text-sage-deep">
          <span className="text-[10px] uppercase tracking-[0.3em]">{t.scroll}</span>
          <span className="text-lg">⌄</span>
        </div>
      </section>

      {/* ---------- Framed sections (content on the rose border) ---------- */}
      <Framed>
        <p className="mx-auto max-w-xl text-center font-display text-2xl leading-relaxed text-forest/90">
          {data.welcomeMessage}
        </p>
        <HeartRule />
      </Framed>

      {s.scratch && (
        <Framed>
          <Heading>{t.scratch}</Heading>
          <ScratchToReveal
            variant="light"
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
          />
        </Framed>
      )}

      {s.countdown && (
        <Framed>
          <p className="mb-2 text-center text-xs uppercase tracking-[0.3em] text-sage-deep">
            {t.saveDate}
          </p>
          <Heading>{t.counting}</Heading>
          <Countdown eventDate={data.eventDate} variant="light" />
        </Framed>
      )}

      <Framed>
        <Heading>{t.timeline}</Heading>
        <div className="mx-auto max-w-md space-y-4">
          {data.mainEvents.map((ev, i) => (
            <div key={i} className="text-center">
              {ev.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ev.image} alt={ev.title} className="mx-auto mb-3 h-40 w-full max-w-xs rounded-xl object-cover" />
              )}
              <p className="text-xs uppercase tracking-widest text-sage-deep">
                {ev.day} · {ev.date}
              </p>
              <p className="font-display text-2xl text-forest">{ev.time}</p>
              <p className="font-script text-3xl text-heritage-gold">{ev.title}</p>
              {ev.note && <p className="text-sm text-forest/70">{ev.note}</p>}
              {i < data.mainEvents.length - 1 && <HeartRule />}
            </div>
          ))}
        </div>
      </Framed>

      {s.venue !== false && (
        <Framed>
          <Heading>{t.venue}</Heading>
          <div className="text-center">
            <p className="font-script text-4xl text-forest">{data.venue.name}</p>
            <p className="mt-2 text-forest/70">{data.venue.address}</p>
            {data.venue.mapsUrl && (
              <a
                href={data.venue.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full border border-heritage-gold/60 px-6 py-2 text-sm text-forest hover:bg-[#f3e9d8]"
              >
                📍 {t.viewMaps}
              </a>
            )}
          </div>
        </Framed>
      )}

      {s.dressCode && (
        <Framed>
          <Heading>{t.dressCode}</Heading>
          <div className="mx-auto max-w-md space-y-3 text-center">
            <p>
              <span className="font-script text-2xl text-heritage-gold">
                {t.women}:{" "}
              </span>
              <span className="text-forest/80">{data.dressCode.women}</span>
            </p>
            <p>
              <span className="font-script text-2xl text-heritage-gold">
                {t.men}:{" "}
              </span>
              <span className="text-forest/80">{data.dressCode.men}</span>
            </p>
          </div>
        </Framed>
      )}

      {s.preEvents && data.preEvents.length > 0 && (
        <Framed>
          <Heading>{t.preEvents}</Heading>
          <div className="mx-auto max-w-md space-y-4 text-center">
            {data.preEvents.map((ev, i) => (
              <div key={i}>
                <p className="font-script text-3xl text-heritage-gold">
                  {ev.title}
                </p>
                <p className="text-xs uppercase tracking-widest text-sage-deep">
                  {ev.date} · {ev.time}
                </p>
                <p className="text-sm text-forest/70">{ev.location}</p>
              </div>
            ))}
          </div>
        </Framed>
      )}

      {s.transportation && (
        <Framed>
          <Heading>{t.transport}</Heading>
          <Paragraph>{data.transportation}</Paragraph>
        </Framed>
      )}
      {s.accommodation && (
        <Framed>
          <Heading>{t.accommodation}</Heading>
          <Paragraph>{data.accommodation}</Paragraph>
        </Framed>
      )}
      {s.gifts && (
        <Framed>
          <Heading>{t.gifts}</Heading>
          <Paragraph>{data.gifts}</Paragraph>
        </Framed>
      )}

      {s.rsvp && (
        <Framed>
          <Heading>{t.rsvp}</Heading>
          <div className="mx-auto max-w-sm">
            <RsvpForm invitationId={invitationId} interactive={interactive} variant="light" />
          </div>
        </Framed>
      )}

      {/* ---------- Footer ---------- */}
      <footer
        className={`relative overflow-hidden py-14 text-center text-[#e7d4c4] ${bg.footer ? "" : "bg-[#3a2b3a]"}`}
        style={sectionImgStyle(bg.footer, "rgba(58,43,58,0.6)")}
      >
        <p className="text-2xl text-heritage-gold">❦</p>
        <p className="mt-2 font-display text-xl">{t.celebrate}</p>
        <p className="mt-2 font-script text-5xl text-[#e8c7cf]">
          {data.groom.name} &amp; {data.bride.name}
        </p>
        <a
          href="/"
          className="mt-8 inline-block text-xs uppercase tracking-[0.25em] text-[#e7d4c4]/70 hover:text-[#e7d4c4]"
        >
          {t.createYours}
        </a>
      </footer>
    </div>
  );
}

/* ----------------------------- pieces ----------------------------- */

/** A section whose content sits inside the floral rose-border frame. */
function Framed({ children }: { children: React.ReactNode }) {
  return (
    <section className="px-4 py-8">
      <div className="rose-frame mx-auto max-w-2xl p-4 sm:p-8">{children}</div>
    </section>
  );
}

function PersonMeta({ person }: { person: InvitationData["groom"] }) {
  return (
    <div className="mt-1 font-display text-base italic text-forest/70">
      {person.parents && <p>{withLineBreaks(person.parents)}</p>}
      {person.education && <p>{withLineBreaks(person.education)}</p>}
      {person.profession && <p>{withLineBreaks(person.profession)}</p>}
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 text-center">
      <h2 className="font-script text-4xl text-forest">{children}</h2>
      <HeartRule />
    </div>
  );
}

function HeartRule() {
  return (
    <div className="mx-auto my-3 flex items-center justify-center gap-2">
      <span className="h-px w-14 bg-heritage-gold/50" />
      <span className="text-heritage-gold">♥</span>
      <span className="h-px w-14 bg-heritage-gold/50" />
    </div>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="mx-auto max-w-md text-center leading-relaxed text-forest/80">
      {children}
    </p>
  );
}
