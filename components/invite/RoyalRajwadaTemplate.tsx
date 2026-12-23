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
    tap: "Tap to Open",
    weds: "weds",
    married: "We're getting married",
    ganesh: "ॐ श्री गणेशाय नमः",
    blessings: "With the heavenly blessings of",
    scroll: "Scroll",
    scratch: "Scratch to Reveal",
    saveDate: "SAVE THE DATE",
    counting: "Counting Down to Our Big Day",
    events: "Wedding Festivities",
    route: "See the route",
    venue: "Venue",
    viewMaps: "View on Google Maps",
    dressCode: "Dress Code",
    women: "Women",
    men: "Men",
    transport: "Transportation",
    accommodation: "Accommodation",
    gifts: "Shagun & Blessings",
    rsvp: "Bless Us with Your Presence",
    celebrate: "We can't wait to celebrate with you!",
    createYours: "Create your own Invitation on Gathbandhan",
    toggle: "हिंदी",
  },
  hi: {
    tap: "खोलने के लिए छुएँ",
    weds: "विवाह",
    married: "हम विवाह कर रहे हैं",
    ganesh: "ॐ श्री गणेशाय नमः",
    blessings: "के शुभ आशीर्वाद से",
    scroll: "नीचे",
    scratch: "खुरच कर देखें",
    saveDate: "तारीख़ याद रखें",
    counting: "हमारे शुभ दिन की उलटी गिनती",
    events: "विवाह समारोह",
    route: "रास्ता देखें",
    venue: "स्थान",
    viewMaps: "गूगल मैप पर देखें",
    dressCode: "पहनावा",
    women: "महिलाएँ",
    men: "पुरुष",
    transport: "आवागमन",
    accommodation: "ठहरने की व्यवस्था",
    gifts: "शगुन व आशीर्वाद",
    rsvp: "अपनी उपस्थिति से आशीर्वाद दें",
    celebrate: "आपके साथ उत्सव मनाने की प्रतीक्षा है!",
    createYours: "अपना निमंत्रण बनाएं — Gathbandhan",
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

const rnd = (i: number, salt: number) =>
  ((i * 9301 + salt * 49297) % 233280) / 233280;

export function RoyalRajwadaTemplate({
  data,
  invitationId,
  interactive = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
}) {
  const [lang] = useState<"en" | "hi">("en");
  const [opened, setOpened] = useState(false);
  const t = T[lang];
  const when = fmt(data.eventDate);
  const s = data.sections;
  const head = lang === "hi" ? "font-deva" : "font-display";

  // Combined festivities list (pre-wedding + main events).
  const festivities = [
    ...data.preEvents.map((e) => ({
      title: e.title,
      date: e.date,
      time: e.time,
      place: e.location,
      image: undefined as string | undefined,
    })),
    ...data.mainEvents.map((e) => ({
      title: e.title,
      date: `${e.day}, ${e.date}`,
      time: e.time,
      place: e.note,
      image: e.image,
    })),
  ];

  const bg = data.backgrounds ?? {};

  return (
    <div className={`relative min-h-screen overflow-x-hidden text-[#4a2d12] ${head} ${bg.body ? "bg-transparent" : ""}`}>
      <PageBgLayer url={bg.body} scrim="rgba(109,16,40,0.3)" />
      <MusicToggle src={data.backgroundMusic} />

      {/* ---------- Cover ---------- */}
      {!opened && (
        <button
          onClick={() => setOpened(true)}
          className="palace-sky fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
          aria-label="Open invitation"
        >
          <PalaceScene />
          <RosePetals />
          <div className="animate-breathe gold-frame relative z-10 flex h-[22rem] w-80 max-w-[85vw] flex-col items-center justify-center rounded-full px-8 text-center">
            <p className="text-3xl text-festive-gold">✦</p>
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-[#6d1028]/70">
              {t.married}
            </p>
            <h1 className={`my-2 ${head} text-4xl font-semibold text-[#6d1028]`}>
              {data.groom.name}
              <span className="mx-2 text-festive-gold">&amp;</span>
              {data.bride.name}
            </h1>
            <span className="mt-3 rounded-full bg-[#6d1028] px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-festive-cream">
              {t.tap}
            </span>
          </div>
        </button>
      )}

      {/* ---------- Hero ---------- */}
      <section
        className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24 text-center ${bg.hero ? "" : "palace-sky"}`}
        style={sectionImgStyle(bg.hero, "rgba(20,97,127,0.25)")}
      >
        {!bg.hero && <PalaceScene />}
        <RosePetals />
        {data.heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="animate-fade-up relative z-10">
          <h1 className={`${head} text-6xl font-semibold leading-tight text-festive-cream drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:text-7xl`}>
            {data.groom.name}
          </h1>
          <p className={`my-2 ${head} text-3xl italic text-festive-gold drop-shadow`}>
            {t.weds}
          </p>
          <h1 className={`${head} text-6xl font-semibold leading-tight text-festive-cream drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:text-7xl`}>
            {data.bride.name}
          </h1>
        </div>
        <div className="animate-bob absolute bottom-6 z-10 flex flex-col items-center text-festive-cream">
          <span className="text-[10px] uppercase tracking-[0.3em]">{t.scroll}</span>
          <span className="text-lg">⌄</span>
        </div>
      </section>

      {/* ---------- Blessings (Ganesha) ---------- */}
      <section className="saffron-paper relative px-6 py-20 text-center">
        <GaneshaEmblem />
        <p className="font-deva mt-4 text-xl text-[#6d1028]">{t.ganesh}</p>
        <p className="mt-8 text-lg text-[#4a2d12]/80">{t.blessings}</p>
        {(data.groom.parents || data.bride.parents) && (
          <p className={`mt-1 ${head} text-2xl text-[#6d1028]`}>
            {withLineBreaks(data.groom.parents)}
            {data.groom.parents && data.bride.parents ? "  &  " : ""}
            {withLineBreaks(data.bride.parents)}
          </p>
        )}
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#4a2d12]/80">
          {data.welcomeMessage}
        </p>
      </section>

      {/* ---------- Scratch ---------- */}
      {s.scratch && (
        <section className="saffron-paper px-6 py-16">
          <Heading cls={head}>{t.scratch}</Heading>
          <ScratchToReveal
            variant="festive"
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
          />
        </section>
      )}

      {/* ---------- Countdown ---------- */}
      {s.countdown && (
        <section className="bg-[#6d1028] px-6 py-16">
          <p className="mb-2 text-center text-xs uppercase tracking-[0.3em] text-festive-gold">
            {t.saveDate}
          </p>
          <Heading cls={head} tone="light">
            {t.counting}
          </Heading>
          <Countdown eventDate={data.eventDate} variant="festive" />
        </section>
      )}

      {/* ---------- Festivities (gold oval frames) ---------- */}
      {festivities.length > 0 && (
        <section className="saffron-paper px-6 py-20">
          <Heading cls={head}>{t.events}</Heading>
          <div className="mx-auto grid max-w-4xl gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {festivities.map((ev, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="gold-frame flex aspect-[4/5] w-full max-w-[16rem] items-center justify-center overflow-hidden rounded-full p-6">
                  {ev.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={ev.image} alt={ev.title} className="h-full w-full rounded-full object-cover" />
                  ) : (
                    <span className="text-5xl">{["🪷", "🌸", "🎉", "💐", "🕯️", "✨"][i % 6]}</span>
                  )}
                </div>
                <h3 className={`mt-4 ${head} text-3xl text-[#6d1028]`}>{ev.title}</h3>
                {ev.date && (
                  <p className="text-sm text-[#4a2d12]/80">{ev.date}</p>
                )}
                {ev.place && (
                  <p className="text-sm text-[#4a2d12]/80">{ev.place}</p>
                )}
                {ev.time && (
                  <p className="text-sm text-[#4a2d12]/80">{ev.time}</p>
                )}
                {data.venue.mapsUrl && (
                  <a
                    href={data.venue.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 text-sm italic text-[#6d1028] underline underline-offset-2 hover:text-fuchsia"
                  >
                    {t.route}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Venue ---------- */}
      {s.venue !== false && (
        <section className="bg-[#6d1028] px-6 py-16 text-center">
          <Heading cls={head} tone="light">
            {t.venue}
          </Heading>
          <p className={`${head} text-4xl text-festive-gold`}>{data.venue.name}</p>
          <p className="mt-2 text-festive-cream/85">{data.venue.address}</p>
          {data.venue.mapsUrl && (
            <a
              href={data.venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-block rounded-full bg-festive-gold px-7 py-2.5 text-sm font-semibold text-[#6d1028] shadow-lg transition hover:brightness-110"
            >
              📍 {t.viewMaps}
            </a>
          )}
        </section>
      )}

      {/* ---------- Dress code ---------- */}
      {s.dressCode && (
        <section className="saffron-paper px-6 py-16">
          <Heading cls={head}>{t.dressCode}</Heading>
          <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2">
            <OvalCard head={head} emoji="👗" title={t.women} body={data.dressCode.women} />
            <OvalCard head={head} emoji="🧥" title={t.men} body={data.dressCode.men} />
          </div>
        </section>
      )}

      {/* ---------- Logistics ---------- */}
      {s.transportation && (
        <section className="bg-[#6d1028] px-6 py-16">
          <Heading cls={head} tone="light">
            {t.transport}
          </Heading>
          <Paragraph tone="light">{data.transportation}</Paragraph>
        </section>
      )}
      {s.accommodation && (
        <section className="saffron-paper px-6 py-16">
          <Heading cls={head}>{t.accommodation}</Heading>
          <Paragraph>{data.accommodation}</Paragraph>
        </section>
      )}
      {s.gifts && (
        <section className="bg-[#6d1028] px-6 py-16">
          <Heading cls={head} tone="light">
            {t.gifts}
          </Heading>
          <Paragraph tone="light">{data.gifts}</Paragraph>
        </section>
      )}

      {/* ---------- RSVP ---------- */}
      {s.rsvp && (
        <section className="saffron-paper px-6 py-16">
          <Heading cls={head}>{t.rsvp}</Heading>
          <div className="mx-auto max-w-md">
            <RsvpForm invitationId={invitationId} interactive={interactive} variant="festive" />
          </div>
        </section>
      )}

      {/* ---------- Footer ---------- */}
      <footer
        className={`relative overflow-hidden py-14 text-center text-festive-cream ${bg.footer ? "" : "bg-[#6d1028]"}`}
        style={sectionImgStyle(bg.footer, "rgba(109,16,40,0.6)")}
      >
        <RosePetals />
        <p className="text-3xl text-festive-gold">✦</p>
        <p className="mt-2 text-lg text-festive-cream/90">{t.celebrate}</p>
        <p className={`mt-2 ${head} text-5xl text-festive-gold`}>
          {data.groom.name} &amp; {data.bride.name}
        </p>
        <a
          href="/"
          className="mt-8 inline-block text-xs uppercase tracking-[0.25em] text-festive-cream/70 hover:text-festive-cream"
        >
          {t.createYours}
        </a>
      </footer>
    </div>
  );
}

/* ----------------------------- pieces ----------------------------- */

function Heading({
  children,
  cls,
  tone,
}: {
  children: React.ReactNode;
  cls: string;
  tone?: "light";
}) {
  return (
    <div className="mb-8 text-center">
      <h2
        className={`${cls} text-4xl font-semibold ${
          tone === "light" ? "text-festive-cream" : "text-[#6d1028]"
        }`}
      >
        {children}
      </h2>
      <div className="mx-auto mt-3 flex items-center justify-center gap-2">
        <span className="h-px w-12 bg-festive-gold" />
        <span className="text-festive-gold">✦</span>
        <span className="h-px w-12 bg-festive-gold" />
      </div>
    </div>
  );
}

function Paragraph({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone?: "light";
}) {
  return (
    <p
      className={`mx-auto max-w-xl text-center text-lg leading-relaxed ${
        tone === "light" ? "text-festive-cream/85" : "text-[#4a2d12]/80"
      }`}
    >
      {children}
    </p>
  );
}

function OvalCard({
  head,
  emoji,
  title,
  body,
}: {
  head: string;
  emoji: string;
  title: string;
  body: string;
}) {
  return (
    <div className="gold-frame rounded-[40px] p-6 text-center">
      <span className="text-4xl">{emoji}</span>
      <p className={`mt-2 ${head} text-2xl text-[#6d1028]`}>{title}</p>
      <p className="mt-1 text-sm text-[#4a2d12]/80">{body}</p>
    </div>
  );
}

/** Sandstone fort silhouette with garden foliage — recreated in SVG. */
function PalaceScene() {
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      {/* fort */}
      <g fill="#cda85f">
        <rect x="70" y="150" width="260" height="150" />
        <rect x="40" y="180" width="60" height="120" />
        <rect x="300" y="180" width="60" height="120" />
        {/* crenellations */}
        {Array.from({ length: 13 }).map((_, i) => (
          <rect key={i} x={72 + i * 20} y="140" width="12" height="14" />
        ))}
        {/* central dome */}
        <path d="M170 150 Q200 95 230 150 Z" fill="#d8b878" />
        <circle cx="200" cy="100" r="6" fill="#e8c98a" />
      </g>
      <g fill="#a9823f" opacity="0.8">
        {/* arched windows */}
        {[110, 150, 250, 290].map((x) => (
          <rect key={x} x={x} y="185" width="18" height="34" rx="9" />
        ))}
        <rect x="188" y="200" width="24" height="100" rx="12" />
      </g>
      {/* foliage */}
      <g>
        {Array.from({ length: 22 }).map((_, i) => (
          <circle
            key={i}
            cx={10 + i * 19}
            cy={288 - (i % 3) * 8}
            r={16 + (i % 4) * 4}
            fill={i % 2 ? "#3f7d3a" : "#4f9145"}
          />
        ))}
      </g>
    </svg>
  );
}

/** Falling rose petals (magenta/pink). */
function RosePetals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 16 }).map((_, i) => (
        <span
          key={i}
          className="animate-petal-drift absolute block"
          style={{
            left: `${Math.round(rnd(i, 1) * 100)}%`,
            width: `${10 + Math.round(rnd(i, 4) * 8)}px`,
            height: `${14 + Math.round(rnd(i, 5) * 10)}px`,
            borderRadius: "0 60% 60% 60%",
            transform: "rotate(45deg)",
            background: i % 2 ? "linear-gradient(135deg,#e0558f,#a4123f)" : "linear-gradient(135deg,#f2a0c0,#d6246e)",
            animationDuration: `${8 + Math.round(rnd(i, 2) * 9)}s`,
            animationDelay: `${Math.round(rnd(i, 3) * 9)}s`,
            opacity: 0.85,
          }}
        />
      ))}
    </div>
  );
}

/** Simple Ganesha-style gold mandala emblem with ॐ. */
function GaneshaEmblem() {
  return (
    <div className="animate-breathe mx-auto flex h-28 w-28 items-center justify-center rounded-full border-[3px] border-[#6d1028] bg-festive-cream/70 shadow-lg">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-festive-gold">
        <span className="font-deva text-5xl text-[#6d1028]">ॐ</span>
      </div>
    </div>
  );
}
