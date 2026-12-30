"use client";

import { useRef, useState } from "react";
import type { InvitationData } from "@/lib/types";
import { Countdown } from "./Countdown";
import { ScratchToReveal } from "./ScratchToReveal";
import { FavouritesCarousel } from "./FavouritesCarousel";
import { FunctionSlide } from "./FunctionSlide";
import { StyledText, withLineBreaks } from "./StyledText";
import { HeritageFrame } from "./HeritageFrame";
import { RsvpForm } from "./RsvpForm";
import { PageBgLayer, sectionImgStyle } from "./PageBg";

// Bundled closing scene for the Punjabi Traditional footer (night palace).
const TRADITIONAL_FOOTER = "/templates/closing-night-palace.jpg";
// Bundled carved-door opening scene for the Punjabi Traditional cover.
const TRADITIONAL_DOOR = "/templates/traditional-door.jpg";

const T = {
  en: {
    tap: "Tap to Open",
    married: "We're getting married",
    blessings: "With the blessings of grandparents",
    cordially: "We cordially invite you to the",
    celebrations: "Wedding Celebrations",
    of: "of",
    with: "with",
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
    rsvpQuestion: "Will you be there?",
    rsvpTapOne: "It would mean a lot to have you with us. Please tap one.",
    withLove: "With Love",
    seeYou: "See you at the wedding",
    celebrate: "We can't wait to celebrate with you!",
    createYours: "Create your own Invitation on Gathbandhan",
    createdBy: "Created by Gathbandhan",
    toggle: "العربية",
  },
  ar: {
    tap: "اضغط للفتح",
    married: "سنتزوج",
    blessings: "بمباركة الأجداد",
    cordially: "يسعدنا دعوتكم لحضور",
    celebrations: "حفل الزفاف",
    of: "لـ",
    with: "مع",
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
    rsvpQuestion: "هل ستكون معنا؟",
    rsvpTapOne: "سيعني لنا الكثير أن تكون معنا. يرجى اختيار واحد.",
    withLove: "مع الحب",
    seeYou: "نراكم في حفل الزفاف",
    celebrate: "لا يسعنا الانتظار للاحتفال معكم!",
    createYours: "أنشئ دعوتك على Gathbandhan",
    createdBy: "صُنع بواسطة Gathbandhan",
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

/** Footer date, formatted "07 • 02 • 2027" (day • month • year). */
function dottedDate(eventDate: string): string {
  const d = new Date(eventDate);
  if (isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd} • ${mm} • ${d.getFullYear()}`;
}

export function RoyalHeritageTemplate({
  data,
  invitationId,
  interactive = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
}) {
  const [lang] = useState<"en" | "ar">(data.language || "en");
  // cover -> opening (curtains part) -> open
  const [stage, setStage] = useState<"cover" | "opening" | "open">("cover");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const t = T[lang];
  const when = fmt(data.eventDate);
  const s = data.sections;
  const fs = (k: string) => data.fieldStyles?.[k];
  // Which partner's name/details lead. Default: groom first.
  const first = data.brideFirst ? data.bride : data.groom;
  const second = data.brideFirst ? data.groom : data.bride;
  const firstKey = data.brideFirst ? "bride.name" : "groom.name";
  const secondKey = data.brideFirst ? "groom.name" : "bride.name";
  const music = data.backgroundMusic;
  // Punjabi Traditional can open two ways: the curtain reveal (default) or an
  // intro video. The checkbox (openWithVideo) picks one — never both.
  const videoOpening =
    data.template === "punjabi-traditional" &&
    !!data.introVideo &&
    !!data.openWithVideo;

  // The cover tap is a user gesture, so we can start the music here.
  // A muted video doesn't use the gesture's one-media budget, so the audio
  // starts on the same tap.
  function open() {
    videoRef.current?.play().catch(() => {});
    const a = audioRef.current;
    if (a) {
      a.volume = 0.6;
      a.play().catch(() => {});
    }
    // Video opening skips the curtain; the curtain opening animates for 2s.
    if (videoOpening) {
      setStage("open");
      return;
    }
    setStage("opening");
    setTimeout(() => setStage("open"), 2000);
  }

  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }

  const bg = data.backgrounds ?? {};
  // Editable page background colour (ignored when a body image is set); falls
  // back to the template's cream default.
  const themeBg = !bg.body ? data.themeBg : undefined;

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`relative min-h-screen text-forest ${bg.body ? "bg-transparent" : themeBg ? "" : "bg-cream"}`}
      style={themeBg ? { backgroundColor: themeBg } : undefined}
    >
      <PageBgLayer url={bg.body} scrim="rgba(241,234,217,0.55)" />

      {/* Background music — started by the cover tap (a user gesture). */}
      {music && (
        <audio
          ref={audioRef}
          src={music}
          loop
          onPlay={() => setMusicPlaying(true)}
          onPause={() => setMusicPlaying(false)}
        />
      )}
      {stage !== "cover" && music && (
        <button
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Mute music" : "Play music"}
          className="fixed bottom-5 right-[max(1.25rem,calc(50vw-15rem+1.25rem))] z-[65] flex h-12 w-12 items-center justify-center rounded-full border border-heritage-gold/70 bg-cream/90 text-forest shadow-lg transition hover:bg-cream"
        >
          {musicPlaying ? "🔊" : "🔈"}
        </button>
      )}

      {/* ---------- Cover ("Tap to Open") ---------- */}
      {/* Punjabi Traditional opens on a carved-door scene with a small invite
          card; other heritage covers keep the gold medallion. */}
      {stage === "cover" && data.template === "punjabi-traditional" && (
        <button
          onClick={open}
          className="fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[30rem] -translate-x-1/2 items-center justify-center bg-cover bg-center"
          style={{
            backgroundImage: `url(${data.coverImage || TRADITIONAL_DOOR})`,
          }}
          aria-label="Open invitation"
        >
          <div className="animate-breathe relative mx-6 flex w-72 max-w-[82vw] flex-col items-center rounded-2xl bg-cream/95 px-8 py-6 text-center shadow-2xl ring-1 ring-heritage-gold/30 backdrop-blur-sm">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-maroon/80">
              {first.name} &amp; {second.name}
            </p>
            <p className="mt-1 font-script text-4xl leading-tight text-maroon">
              You&apos;re Invited
            </p>
            <Divider />
            <span className="mt-3 rounded-full bg-maroon px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.3em] text-cream shadow-md">
              <StyledText s={fs("coverText")}>{data.coverText || t.tap}</StyledText>
            </span>
            {(data.coverSubtext || "").trim() && (
              <p className="mt-3 font-script text-2xl leading-tight text-maroon">
                <StyledText s={fs("coverSubtext")}>{data.coverSubtext}</StyledText>
              </p>
            )}
          </div>
        </button>
      )}
      {stage === "cover" && data.template !== "punjabi-traditional" && (
        <button
          onClick={open}
          className={`fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[30rem] -translate-x-1/2 items-center justify-center ${
            data.coverImage ? "bg-cover bg-center" : "leaf-wash"
          }`}
          style={
            data.coverImage
              ? { backgroundImage: `url(${data.coverImage})` }
              : undefined
          }
          aria-label="Open invitation"
        >
          {data.coverImage && (
            <div className="absolute inset-0 bg-black/25" aria-hidden />
          )}
          <div
            className={`animate-breathe relative flex h-[26rem] w-80 max-w-[85vw] flex-col items-center justify-center rounded-[48%] border-[6px] border-double border-heritage-gold px-8 text-center shadow-2xl ${
              data.coverImage ? "bg-cream/80 backdrop-blur-sm" : "bg-cream"
            }`}
          >
            <Pearls className="absolute -top-3" />
            <Pearls className="absolute -bottom-3" />
            {data.coverLogo ? (
              <img
                src={data.coverLogo}
                alt=""
                className="mb-3 object-contain"
                style={{
                  width: `${data.coverLogoSize || 96}px`,
                  maxWidth: "75%",
                }}
              />
            ) : (
              <LeafSpray className="mb-4 h-10 text-heritage-gold" />
            )}
            <Divider />
            <p className="my-3 font-display text-2xl uppercase tracking-[0.35em] text-forest">
              <StyledText s={fs("coverText")}>{data.coverText || t.tap}</StyledText>
            </p>
            {(data.coverSubtext || "").trim() && (
              <p className="mb-3 font-script text-2xl leading-tight text-maroon">
                <StyledText s={fs("coverSubtext")}>{data.coverSubtext}</StyledText>
              </p>
            )}
            <Divider />
            <LeafSpray className="mt-4 h-10 rotate-180 text-heritage-gold" />
          </div>
        </button>
      )}

      {/* ---------- Curtain reveal (skipped in video-opening mode) ---------- */}
      {!videoOpening && stage !== "open" && (
        <div className="pointer-events-none fixed inset-y-0 left-1/2 z-[55] flex w-full max-w-[30rem] -translate-x-1/2">
          <Curtain side="left" opening={stage === "opening"} />
          <Curtain side="right" opening={stage === "opening"} />
        </div>
      )}

      {/* ---------- Intro reveal video (Punjabi Traditional) ----------
          Shown only when "Open with the intro video" is on. The muted video is
          started by the cover tap (not autoplay), so one tap plays the video and
          the music together. */}
      {videoOpening && (
        <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-forest">
          <video
            ref={videoRef}
            src={data.introVideo}
            muted
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
          <div className="relative z-10 text-center text-cream drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
            <p className="mb-2 text-xs uppercase tracking-[0.35em] text-cream/85">
              {t.married}
            </p>
            <h1 className="font-display text-5xl leading-none sm:text-6xl">
              <StyledText s={fs(firstKey)}>{first.name}</StyledText>
            </h1>
            <p className="my-1 font-display text-3xl text-heritage-gold">
              {t.with}
            </p>
            <h1 className="font-display text-5xl leading-none sm:text-6xl">
              <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </h1>
          </div>
          <div className="animate-bob absolute bottom-6 z-10 flex flex-col items-center text-cream">
            <span className="text-sm uppercase tracking-[0.3em]">{t.scroll}</span>
            <span className="text-2xl">⌄</span>
          </div>
        </section>
      )}

      {/* ---------- Full-width front-page image (Virasat) — replaces the hero ---------- */}
      {data.template === "punjabi-virasat" && (data.preCoupleImage || "").trim() && (
        <section className="w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.preCoupleImage}
            alt=""
            loading="lazy"
            decoding="async"
            className="block w-full object-cover"
          />
        </section>
      )}

      {/* ---------- Pre-couple image (Traditional only, optional) ---------- */}
      {data.template === "punjabi-traditional" && data.preCoupleImage && (
        <section className="px-5 py-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.preCoupleImage}
            alt=""
            loading="lazy"
            decoding="async"
            className="mx-auto w-full max-w-md rounded-[28px] object-cover shadow-lg"
          />
          {(data.preCoupleImageText || "").trim() && (
            <p className="mx-auto mt-6 max-w-2xl text-center font-display text-2xl leading-relaxed text-forest/90">
              <StyledText s={fs("preCoupleImageText")}>
                {withLineBreaks(data.preCoupleImageText)}
              </StyledText>
            </p>
          )}
        </section>
      )}

      {/* ---------- Hero (framed invitation card) — hidden on Virasat when a
           full-width front-page image is provided ---------- */}
      {!(data.template === "punjabi-virasat" && (data.preCoupleImage || "").trim()) && (
      <section
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 text-center"
        style={sectionImgStyle(bg.hero, "rgba(241,234,217,0.35)")}
      >
        {data.heroImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <HeritageFrame className="animate-fade-up z-10 w-full max-w-md">
          <div
            className="reveal-seq flex flex-col items-center px-[15%] pb-[27%] pt-[28%] text-center text-forest"
            style={{ "--hs": data.heroSpacing ?? 1 } as React.CSSProperties}
          >
            {/* Sacred symbol: Ik Onkar (default), Ganesh, or none (hidden) */}
            {data.heroSymbol === "none" ? null : data.heroSymbol === "ganesh" ? (
              data.ganeshImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.ganeshImage}
                  alt="Ganesha"
                  className="object-contain"
                  style={{
                    width: `${data.ganeshSize ?? 5}rem`,
                    height: `${data.ganeshSize ?? 5}rem`,
                  }}
                />
              ) : (
                <p
                  className="font-deva text-4xl font-bold leading-none text-heritage-gold sm:text-5xl"
                  lang="hi"
                  aria-label="Om"
                >
                  ॐ
                </p>
              )
            ) : (
              <p
                className="text-4xl font-bold leading-none text-heritage-gold sm:text-5xl"
                lang="pa"
                aria-label="Ik Onkar"
              >
                ੴ
              </p>
            )}

            {/* Shabad / Gurbani couplet — shown only when provided */}
            {(data.shabad || "").trim() && (
              <p
                className="whitespace-pre-line font-display text-lg leading-relaxed text-forest"
                style={{ marginTop: "calc(1.5rem * var(--hs))" }}
                lang="pa"
              >
                <StyledText s={fs("shabad")}>{data.shabad}</StyledText>
              </p>
            )}

            {/* Blessings of grandparents — shown only when provided */}
            {(data.grandparents || "").trim() && (
              <>
                <p
                  className="font-display text-[0.7rem] uppercase tracking-[0.18em] text-heritage-gold"
                  style={{ marginTop: "calc(1.75rem * var(--hs))" }}
                >
                  {data.blessingLabel || t.blessings}
                </p>
                <p className="mt-1 font-script text-3xl leading-tight text-forest">
                  <StyledText s={fs("grandparents")}>
                    {data.grandparents}
                  </StyledText>
                </p>
              </>
            )}

            {/* Invitation line */}
            <p
              className="font-display text-base italic text-forest/80"
              style={{ marginTop: "calc(1.75rem * var(--hs))" }}
            >
              {withLineBreaks(data.inviteLine || t.cordially)}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold uppercase tracking-[0.12em] text-heritage-gold sm:text-3xl">
              {withLineBreaks(data.celebrationTitle || t.celebrations)}
            </h2>
            <p
              className="px-4 pb-1 font-display text-lg italic leading-relaxed text-forest/70"
              style={{ marginTop: "calc(1rem * var(--hs))" }}
            >
              {t.of}
            </p>

            {/* First partner */}
            <h1 className="mt-2 w-full font-script text-[2.5rem] leading-tight text-forest [overflow-wrap:anywhere] sm:text-6xl">
              <StyledText s={fs(firstKey)}>{first.name}</StyledText>
            </h1>
            <PersonMeta person={first} />

            {/* with */}
            <div
              className="flex w-full items-center justify-center gap-3 text-heritage-gold/70"
              style={{ marginTop: "calc(1rem * var(--hs))", marginBottom: "calc(1rem * var(--hs))" }}
            >
              <span className="h-px w-10 bg-heritage-gold/50" />
              <span className="font-display text-lg italic text-forest/70">
                {data.withLabel || t.with}
              </span>
              <span className="h-px w-10 bg-heritage-gold/50" />
            </div>

            {/* Second partner */}
            <h1 className="w-full font-script text-[2.5rem] leading-tight text-forest [overflow-wrap:anywhere] sm:text-6xl">
              <StyledText s={fs(secondKey)}>{second.name}</StyledText>
            </h1>
            <PersonMeta person={second} />
          </div>
        </HeritageFrame>
      </section>
      )}

      {/* ---------- Welcome ---------- */}
      <Section>
        <p className="mx-auto max-w-2xl text-center font-display text-2xl leading-relaxed text-forest/90">
          <StyledText s={fs("welcomeMessage")}>{data.welcomeMessage}</StyledText>
        </p>
      </Section>

      {/* ---------- A Few Favourites (couple photo carousel) ---------- */}
      {data.slideshow.length > 0 && (
        <FavouritesCarousel images={data.slideshow} />
      )}

      {/* ---------- Scratch ---------- */}
      {s.scratch && (
        <Section>
          <Heading>{t.scratch}</Heading>
          <ScratchToReveal
            variant="light"
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
          />
        </Section>
      )}

      {/* ---------- Countdown ---------- */}
      {s.countdown && (
        <Section>
          <p className="mb-2 text-center text-xs uppercase tracking-[0.3em] text-sage-deep">
            {t.saveDate}
          </p>
          <Heading>{t.counting}</Heading>
          <Countdown eventDate={data.eventDate} variant="light" />
        </Section>
      )}

      {/* ---------- Functions — one full-screen slide each (doorsofjoy style) ---------- */}
      {data.mainEvents.map((ev, i) => (
        <FunctionSlide
          key={i}
          ev={ev}
          preTitleStyle={fs(`mainEvents.${i}.preTitle`)}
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
        <Section>
          <Heading>{t.venue}</Heading>
          <div className="text-center">
            <p className="font-script text-4xl text-forest">{withLineBreaks(data.venue.name)}</p>
            <p className="mt-2 text-forest/70">{withLineBreaks(data.venue.address)}</p>
            {data.venue.mapsUrl && (
              <a
                href={data.venue.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full border border-heritage-gold/60 px-6 py-2 text-sm text-forest hover:bg-cream-deep"
              >
                📍 {t.viewMaps}
              </a>
            )}
          </div>
        </Section>
      )}

      {/* ---------- Dress code ---------- */}
      {s.dressCode && (
        <Section tinted>
          <Heading>{t.dressCode}</Heading>
          <div className="mx-auto grid max-w-xl gap-4 sm:grid-cols-2">
            <Card title={t.women} body={data.dressCode.women} />
            <Card title={t.men} body={data.dressCode.men} />
          </div>
        </Section>
      )}

      {/* ---------- Pre-wedding ---------- */}
      {s.preEvents && data.preEvents.length > 0 && (
        <Section>
          <Heading>{t.preEvents}</Heading>
          <div className="mx-auto max-w-xl space-y-4">
            {data.preEvents.map((ev, i) => (
              <div key={i} className="rounded-2xl border border-heritage-gold/30 bg-cream p-5 text-center">
                <p className="text-xs uppercase tracking-widest text-sage-deep">
                  {ev.date} · {ev.time}
                </p>
                <p className="mt-1 font-script text-3xl text-heritage-gold">{withLineBreaks(ev.title)}</p>
                <p className="text-sm text-forest/70">{withLineBreaks(ev.location)}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ---------- Logistics ---------- */}
      {s.transportation && (
        <Section tinted>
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
        <Section tinted>
          <Heading>{t.gifts}</Heading>
          <Paragraph>{data.gifts}</Paragraph>
        </Section>
      )}

      {/* ---------- Showcase image (Traditional only, optional) ---------- */}
      {data.template === "punjabi-traditional" && data.showcaseImage && (
        <section className="px-5 py-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.showcaseImage}
            alt=""
            loading="lazy"
            decoding="async"
            className="mx-auto w-full max-w-md rounded-[28px] object-cover shadow-lg"
          />
        </section>
      )}

      {/* ---------- RSVP ---------- */}
      {s.rsvp && (
        <Section>
          <div className="mb-6 text-center">
            <p className="text-sm uppercase tracking-[0.35em] text-heritage-gold">
              {t.rsvp}
            </p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-wide text-forest">
              <StyledText s={fs("rsvpHeading")}>
                {data.rsvpHeading || t.rsvpQuestion}
              </StyledText>
            </h2>
            <OrnDivider />
          </div>
          <p className="mx-auto mb-7 max-w-xl text-center leading-relaxed text-forest/80">
            <StyledText s={fs("rsvpIntro")}>
              {data.rsvpIntro || t.rsvpTapOne}
            </StyledText>
          </p>
          {!data.hideRsvpForm && (
            <div className="mx-auto max-w-md">
              <RsvpForm invitationId={invitationId} interactive={interactive} variant="light" />
            </div>
          )}
        </Section>
      )}

      {/* ---------- Footer ---------- */}
      {/* Punjabi Traditional defaults to the bundled night-palace closing scene
          (a custom uploaded footer background still wins). The section is made
          tall so the full illustration — stars above, domes below — is shown. */}
      {(() => {
        const footerImg = data.footerPlain
          ? ""
          : bg.footer ||
            (data.template === "punjabi-traditional" ? TRADITIONAL_FOOTER : "");
        return (
          <footer
            className={`relative flex min-h-[90vh] flex-col justify-between overflow-hidden border-t border-heritage-gold/20 px-6 pb-10 pt-20 text-center text-cream ${footerImg ? "" : "bg-sage"}`}
            style={
              footerImg
                ? {
                    backgroundImage: `url("${footerImg}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "bottom center",
                  }
                : undefined
            }
          >
            {/* Legibility scrim — darkens the upper sky where the text sits. */}
            {footerImg && (
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
                aria-hidden
              />
            )}

            <div className="relative z-10">
              <p className="text-sm uppercase tracking-[0.35em] text-heritage-gold">
                <StyledText s={fs("footerEyebrow")}>
                  {data.footerEyebrow || t.withLove}
                </StyledText>
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold uppercase leading-tight tracking-wide text-cream sm:text-5xl">
                <StyledText s={fs("footerHeading")}>
                  {data.footerHeading || t.seeYou}
                </StyledText>
              </h2>
              <p className="mx-auto mt-5 max-w-md font-display text-lg italic leading-relaxed text-cream/90">
                <StyledText s={fs("closingMessage")}>
                  {data.closingMessage || t.celebrate}
                </StyledText>
              </p>
              {data.footerSecondary && (
                <p className="mx-auto mt-4 max-w-md font-display text-lg italic leading-relaxed text-heritage-gold">
                  <StyledText s={fs("footerSecondary")}>
                    {data.footerSecondary}
                  </StyledText>
                </p>
              )}
              {!data.footerHideNames && (
                <>
                  <p className="mt-8 font-script text-6xl leading-tight text-cream">
                    <StyledText s={fs(firstKey)}>{first.name}</StyledText>
                  </p>
                  <p className="my-1 font-script text-3xl text-heritage-gold">&amp;</p>
                  <p className="font-script text-6xl leading-tight text-cream">
                    <StyledText s={fs(secondKey)}>{second.name}</StyledText>
                  </p>
                </>
              )}
              {!data.footerHideDate && dottedDate(data.eventDate) && (
                <p className="mt-6 text-xl tracking-[0.35em] text-heritage-gold">
                  {dottedDate(data.eventDate)}
                </p>
              )}
              {data.footerNote && (
                <p className="mt-5 font-display text-base italic text-cream/85">
                  <StyledText s={fs("footerNote")}>{data.footerNote}</StyledText>
                </p>
              )}
            </div>

            {!data.hideBranding && (
              <div className="relative z-10">
                {data.creditInstagram ? (
                  <a
                    href={data.creditInstagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-sm uppercase tracking-[0.3em] text-heritage-gold underline decoration-heritage-gold/50 underline-offset-[6px] transition hover:text-cream hover:decoration-cream/60"
                  >
                    {data.creditText || t.createdBy}
                  </a>
                ) : (
                  <span className="inline-block text-sm uppercase tracking-[0.3em] text-heritage-gold">
                    {data.creditText || t.createdBy}
                  </span>
                )}
              </div>
            )}
          </footer>
        );
      })()}
    </div>
  );
}

/* ----------------------------- Decorative atoms ----------------------------- */

function PersonMeta({ person }: { person: InvitationData["groom"] }) {
  return (
    <div className="mt-1 font-display text-base italic text-forest/70">
      {person.parents && <p>{withLineBreaks(person.parents)}</p>}
      {person.education && <p>{withLineBreaks(person.education)}</p>}
      {person.profession && <p>{withLineBreaks(person.profession)}</p>}
    </div>
  );
}

function Section({
  children,
  tinted,
}: {
  children: React.ReactNode;
  tinted?: boolean;
}) {
  return (
    <section className={`px-6 py-14 ${tinted ? "bg-cream-deep/40" : ""}`}>
      <div className="reveal-seq mx-auto max-w-3xl">{children}</div>
    </section>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 text-center">
      <h2 className="font-display text-4xl font-semibold tracking-wide text-forest">
        {children}
      </h2>
      <OrnDivider />
    </div>
  );
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="mx-auto max-w-xl text-center leading-relaxed text-forest/80">
      {withLineBreaks(children)}
    </p>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-heritage-gold/30 bg-cream p-5 text-center">
      <p className="font-script text-3xl text-heritage-gold">{title}</p>
      <p className="mt-2 text-sm text-forest/80">{withLineBreaks(body)}</p>
    </div>
  );
}

/** Thin gold rule with a central diamond. */
function OrnDivider() {
  return (
    <div className="mx-auto my-3 flex items-center justify-center gap-2">
      <span className="h-px w-16 bg-heritage-gold/60" />
      <span className="text-heritage-gold">◆</span>
      <span className="h-px w-16 bg-heritage-gold/60" />
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center justify-center gap-2 text-heritage-gold/80">
      <span className="h-px w-10 bg-heritage-gold/50" />
      <span className="text-xs">◆</span>
      <span className="h-px w-10 bg-heritage-gold/50" />
    </div>
  );
}

function Pearls({ className = "" }: { className?: string }) {
  return (
    <div className={`left-1/2 flex -translate-x-1/2 gap-1 ${className}`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="h-3 w-3 rounded-full bg-gradient-to-br from-white to-cream-deep shadow"
        />
      ))}
    </div>
  );
}

function LeafSpray({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 40" className={className} fill="none" aria-hidden>
      <path
        d="M50 38 C50 20 50 10 50 2 M50 14 C40 10 32 12 26 6 M50 14 C60 10 68 12 74 6 M50 24 C42 21 36 22 31 17 M50 24 C58 21 64 22 69 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Curtain({ side, opening }: { side: "left" | "right"; opening: boolean }) {
  const anim = opening
    ? side === "left"
      ? "curtain-open-left"
      : "curtain-open-right"
    : "";
  return (
    <div className={`curtain-fabric relative h-full w-1/2 ${anim}`}>
      {/* pearl strand along inner edge */}
      <div
        className={`absolute top-0 flex h-full flex-col justify-around ${
          side === "left" ? "right-1" : "left-1"
        }`}
      >
        {Array.from({ length: 22 }).map((_, i) => (
          <span
            key={i}
            className="h-3 w-3 rounded-full bg-gradient-to-br from-white to-cream-deep shadow"
          />
        ))}
      </div>
      {/* tassel */}
      <div
        className={`absolute top-28 ${side === "left" ? "right-6" : "left-6"} flex flex-col items-center`}
      >
        <span className="h-4 w-4 rounded-full bg-cream-deep shadow" />
        <span className="h-16 w-6 rounded-b-full bg-gradient-to-b from-cream-deep to-heritage-gold/40" />
      </div>
    </div>
  );
}
