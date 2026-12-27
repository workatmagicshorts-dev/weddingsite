"use client";

import { useRef, useState } from "react";
import type { InvitationData } from "@/lib/types";
import { Countdown } from "./Countdown";
import { ScratchToReveal } from "./ScratchToReveal";
import { RsvpForm } from "./RsvpForm";
import { FavouritesCarousel } from "./FavouritesCarousel";
import { FunctionSlide } from "./FunctionSlide";
import { StyledText, withLineBreaks } from "./StyledText";
import { SkyBlossomFrame } from "./SkyBlossomFrame";

const HERO_DEFAULT = "/templates/sky-hero.webp";
const BASE_DEFAULT = "/templates/sky-base.webp";

const T = {
  en: {
    tap: "Open Invitation",
    married: "We're getting married",
    scroll: "Scroll",
    moments: "Our Moments",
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
    moments: "لحظاتنا",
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

export function SkyBlossomTemplate({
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
  const [musicPlaying, setMusicPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const t = T[lang];
  const introVideo = data.introVideo;
  const hasVideo = !!introVideo;
  const music = data.backgroundMusic;
  const when = fmt(data.eventDate);
  const s = data.sections;
  const fs = (k: string) => data.fieldStyles?.[k];
  // Which partner's name/details lead. Default (false) = groom first.
  const first = data.brideFirst ? data.bride : data.groom;
  const second = data.brideFirst ? data.groom : data.bride;
  const firstKey = data.brideFirst ? "bride.name" : "groom.name";
  const secondKey = data.brideFirst ? "groom.name" : "bride.name";

  const heroBg = data.backgrounds?.hero || HERO_DEFAULT;
  const baseBg = data.backgrounds?.body || BASE_DEFAULT;

  // One tap on the cover opens the invite AND starts both the (muted) video and
  // the music. A muted video doesn't use up the tap's one-media-per-gesture
  // budget, so the audio starts on the same tap.
  function openInvite() {
    setOpened(true);
    videoRef.current?.play().catch(() => {});
    const a = audioRef.current;
    if (a) {
      a.volume = 0.6;
      a.play().catch(() => {});
    }
  }

  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="relative min-h-screen text-[#3f5b78]"
      style={{
        backgroundImage: `url("${baseBg}")`,
        backgroundSize: "100% auto",
        backgroundRepeat: "repeat-y",
      }}
    >
      {/* Background music (started by the cover's play button). */}
      {music && (
        <audio
          ref={audioRef}
          src={music}
          loop
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
        />
      )}
      {opened && music && (
        <button
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Mute music" : "Play music"}
          className="fixed bottom-5 right-5 z-[65] flex h-12 w-12 items-center justify-center rounded-full border border-[#9bb4cf] bg-white/85 text-[#3f5b78] shadow-lg transition hover:bg-white"
        >
          {musicPlaying ? "🔊" : "🔈"}
        </button>
      )}

      {/* ---------- Slide 1: Video with the couple's names ----------
          The muted video is started by the cover's play button (not autoplay),
          so one tap plays both the video and the music. */}
      {hasVideo && (
        <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#eaf2fb]">
          <video
            ref={videoRef}
            src={introVideo}
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/25" />

          {/* couple names overlaid on the video */}
          <div className="relative z-10 text-center text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            <p className="mb-2 text-xs uppercase tracking-[0.3em] text-white/85">
              {t.married}
            </p>
            <h1 className="font-script text-6xl leading-none sm:text-7xl">
              <StyledText s={fs(firstKey)}>{first.name}</StyledText>
            </h1>
            <p className="my-1 font-script text-4xl text-white/90">&amp;</p>
            <h1 className="font-script text-6xl leading-none sm:text-7xl">
              <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </h1>
          </div>

          {/* scroll hint */}
          <div className="animate-bob absolute bottom-6 z-10 flex flex-col items-center text-white">
            <span className="text-[10px] uppercase tracking-[0.3em]">{t.scroll}</span>
            <span className="text-lg">⌄</span>
          </div>
        </section>
      )}

      {/* ---------- Cover: one play button opens the invite + starts video & music ---------- */}
      {!opened && (
        <button
          onClick={openInvite}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-cover bg-top px-6"
          style={{ backgroundImage: `url("${heroBg}")` }}
          aria-label="Open invitation"
        >
          <div className="flex flex-col items-center rounded-3xl bg-white/70 px-10 py-12 text-center shadow-xl backdrop-blur-sm">
            <p className="text-2xl text-[#7fa0c4]">❀</p>
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-[#6f87a5]">
              {t.married}
            </p>
            <h1 className="mt-2 font-script text-6xl text-[#3f5b78]">
              <StyledText s={fs(firstKey)}>{first.name}</StyledText>
            </h1>
            <p className="font-script text-3xl text-[#7fa0c4]">&amp;</p>
            <h1 className="font-script text-6xl text-[#3f5b78]">
              <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </h1>
            <span className="mt-6 flex items-center gap-2 rounded-full bg-[#3f5b78] px-7 py-3 text-sm font-medium text-white shadow-lg motion-safe:animate-pulse">
              <span>▶</span>
              <span>
                {hasVideo ? "Play" : data.coverText || t.tap}
              </span>
            </span>
          </div>
        </button>
      )}

      {/* ---------- Hero ---------- */}
      <section
        className="relative flex min-h-screen flex-col items-center justify-center bg-cover bg-top px-3 py-16 text-center"
        style={{ backgroundImage: `url("${heroBg}")` }}
      >
        <SkyBlossomFrame className="animate-fade-up w-full max-w-xl">
          <div className="reveal-seq flex flex-col items-center px-[15%] pb-[44%] pt-[45%] text-center">
            <p className="mb-2 text-3xl text-[#7fa0c4]">❀</p>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[#6f87a5]">
              {t.married}
            </p>
            {(data.grandparents || "").trim() && (
              <div className="mb-5">
                <p className="text-[0.7rem] uppercase tracking-[0.2em] text-[#6f87a5]">
                  {data.blessingLabel || "With the blessings of grandparents"}
                </p>
                <p className="mt-1 font-script text-3xl leading-tight text-[#3f5b78]">
                  <StyledText s={fs("grandparents")}>
                    {data.grandparents}
                  </StyledText>
                </p>
              </div>
            )}
            <h1 className="w-full font-script text-4xl leading-tight text-[#3f5b78] [overflow-wrap:anywhere] sm:text-5xl">
              <StyledText s={fs(firstKey)}>{first.name}</StyledText>
            </h1>
            <PersonMeta person={first} />
            <p className="my-2 font-script text-4xl text-[#7fa0c4]">&amp;</p>
            <h1 className="w-full font-script text-4xl leading-tight text-[#3f5b78] [overflow-wrap:anywhere] sm:text-5xl">
              <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </h1>
            <PersonMeta person={second} />
          </div>
        </SkyBlossomFrame>
        <div className="animate-bob absolute bottom-6 flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#6f87a5]">
            {t.scroll}
          </span>
          <span className="text-lg text-[#6f87a5]">⌄</span>
        </div>
      </section>

      {/* ---------- Welcome ---------- */}
      <Card>
        <p className="text-center font-display text-2xl leading-relaxed text-[#3f5b78]">
          <StyledText s={fs("welcomeMessage")}>{data.welcomeMessage}</StyledText>
        </p>
        <Rule />
      </Card>

      {/* ---------- A Few Favourites (couple photo carousel) ---------- */}
      {data.slideshow && data.slideshow.length > 0 && (
        <FavouritesCarousel images={data.slideshow} variant="sky" />
      )}

      {/* ---------- Scratch ---------- */}
      {s.scratch && (
        <Card>
          <Heading>{t.scratch}</Heading>
          <ScratchToReveal
            variant="light"
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
          />
        </Card>
      )}

      {/* ---------- Countdown ---------- */}
      {s.countdown && (
        <Card>
          <p className="mb-2 text-center text-xs uppercase tracking-[0.3em] text-[#6f87a5]">
            {t.saveDate}
          </p>
          <Heading>{t.counting}</Heading>
          <Countdown eventDate={data.eventDate} variant="light" />
        </Card>
      )}

      {/* ---------- Functions — one full-screen slide each (card + masked photo) ---------- */}
      {data.mainEvents.map((ev, i) => (
        <FunctionSlide
          key={i}
          ev={ev}
          variant="sky"
          titleStyle={fs(`mainEvents.${i}.title`)}
          venueStyle={fs(`mainEvents.${i}.venue`)}
          dayStyle={fs(`mainEvents.${i}.day`)}
          dateStyle={fs(`mainEvents.${i}.date`)}
          timeStyle={fs(`mainEvents.${i}.time`)}
          noteStyle={fs(`mainEvents.${i}.note`)}
        />
      ))}

      {/* ---------- Venue ---------- */}
      {s.venue !== false && (
        <Card>
          <div className="mx-auto max-w-md rounded-3xl bg-white/60 px-8 py-10 text-center shadow-sm backdrop-blur-sm">
            <Heading>{t.venue}</Heading>
            <p className="font-script text-6xl font-semibold leading-tight text-[#3f5b78]">
              {data.venue.name}
            </p>
            <p className="mt-3 text-[#3f5b78]/70">{data.venue.address}</p>
            {data.venue.mapsUrl && (
              <a
                href={data.venue.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full bg-[#3f5b78] px-6 py-2 text-sm text-white hover:brightness-110"
              >
                📍 {t.viewMaps}
              </a>
            )}
          </div>
        </Card>
      )}

      {/* ---------- Dress code ---------- */}
      {s.dressCode && (
        <Card>
          <Heading>{t.dressCode}</Heading>
          <div className="space-y-2 text-center">
            <p>
              <span className="font-script text-2xl text-[#7fa0c4]">
                {t.women}:{" "}
              </span>
              <span className="text-[#3f5b78]/80">{data.dressCode.women}</span>
            </p>
            <p>
              <span className="font-script text-2xl text-[#7fa0c4]">
                {t.men}:{" "}
              </span>
              <span className="text-[#3f5b78]/80">{data.dressCode.men}</span>
            </p>
          </div>
        </Card>
      )}

      {/* ---------- Pre-wedding ---------- */}
      {s.preEvents && data.preEvents.length > 0 && (
        <Card>
          <Heading>{t.preEvents}</Heading>
          <div className="space-y-4 text-center">
            {data.preEvents.map((ev, i) => (
              <div key={i}>
                <p className="font-script text-3xl text-[#7fa0c4]">{ev.title}</p>
                <p className="text-xs uppercase tracking-widest text-[#6f87a5]">
                  {ev.date} · {ev.time}
                </p>
                <p className="text-sm text-[#3f5b78]/70">{ev.location}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ---------- Logistics ---------- */}
      {s.transportation && (
        <Card>
          <Heading>{t.transport}</Heading>
          <Paragraph>{data.transportation}</Paragraph>
        </Card>
      )}
      {s.accommodation && (
        <Card>
          <Heading>{t.accommodation}</Heading>
          <Paragraph>{data.accommodation}</Paragraph>
        </Card>
      )}
      {s.gifts && (
        <Card>
          <Heading>{t.gifts}</Heading>
          <Paragraph>{data.gifts}</Paragraph>
        </Card>
      )}

      {/* ---------- RSVP ---------- */}
      {s.rsvp && (
        <Card>
          <Heading>
            <StyledText s={fs("rsvpHeading")}>
              {data.rsvpHeading || t.rsvp}
            </StyledText>
          </Heading>
          {data.rsvpIntro && (
            <p className="mx-auto mb-6 max-w-xl text-center leading-relaxed text-[#3f5b78]/80">
              <StyledText s={fs("rsvpIntro")}>{data.rsvpIntro}</StyledText>
            </p>
          )}
          <div className="mx-auto max-w-sm">
            <RsvpForm invitationId={invitationId} interactive={interactive} variant="light" />
          </div>
        </Card>
      )}

      {/* ---------- Footer ---------- */}
      <footer className="px-6 py-16 text-center">
        <div className="mx-auto max-w-md rounded-3xl bg-white/70 px-8 py-10 backdrop-blur-sm">
          <p className="text-2xl text-[#7fa0c4]">❀</p>
          {(data.footerEyebrow || "").trim() && (
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-[#6f87a5]">
              <StyledText s={fs("footerEyebrow")}>{data.footerEyebrow}</StyledText>
            </p>
          )}
          {(data.footerHeading || "").trim() && (
            <h2 className="mt-1 font-display text-2xl font-semibold uppercase tracking-wide text-[#3f5b78]">
              <StyledText s={fs("footerHeading")}>{data.footerHeading}</StyledText>
            </h2>
          )}
          <p className="mt-2 font-display text-xl text-[#3f5b78]">
            <StyledText s={fs("closingMessage")}>
              {data.closingMessage || t.celebrate}
            </StyledText>
          </p>
          {(data.footerSecondary || "").trim() && (
            <p className="mt-2 font-display text-lg italic text-[#7fa0c4]">
              <StyledText s={fs("footerSecondary")}>{data.footerSecondary}</StyledText>
            </p>
          )}
          {!data.footerHideNames && (
            <p className="mt-2 font-script text-5xl text-[#3f5b78]">
              <StyledText s={fs(firstKey)}>{first.name}</StyledText> &amp; <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </p>
          )}
          {data.footerNote && (
            <p className="mt-3 font-display text-base italic text-[#3f5b78]/80">
              <StyledText s={fs("footerNote")}>{data.footerNote}</StyledText>
            </p>
          )}
          {!data.hideBranding && (
            <a
              href="/"
              className="mt-6 inline-block text-xs uppercase tracking-[0.25em] text-[#6f87a5] hover:text-[#3f5b78]"
            >
              {t.createYours}
            </a>
          )}
        </div>
      </footer>
    </div>
  );
}

/* ----------------------------- pieces ----------------------------- */

function PersonMeta({ person }: { person: InvitationData["groom"] }) {
  return (
    <div className="mt-1 font-display text-base italic text-[#3f5b78]/70">
      {person.parents && <p>{withLineBreaks(person.parents)}</p>}
      {person.education && <p>{withLineBreaks(person.education)}</p>}
      {person.profession && <p>{withLineBreaks(person.profession)}</p>}
    </div>
  );
}

/** Content centered between the base image's floral side borders — no card box,
 * so it sits directly on the background. */
function Card({
  children,
  wide,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section className="px-6 py-12 sm:px-8">
      <div className={`reveal-seq mx-auto ${wide ? "max-w-2xl" : "max-w-xl"}`}>
        {children}
      </div>
    </section>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 text-center">
      <h2 className="font-script text-4xl text-[#3f5b78]">{children}</h2>
      <Rule />
    </div>
  );
}

function Rule() {
  return (
    <div className="mx-auto my-3 flex items-center justify-center gap-2">
      <span className="h-px w-12 bg-[#9bb4cf]" />
      <span className="text-[#7fa0c4]">❀</span>
      <span className="h-px w-12 bg-[#9bb4cf]" />
    </div>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-center leading-relaxed text-[#3f5b78]/80">{children}</p>
  );
}
