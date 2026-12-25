"use client";

import { useMemo, useRef, useState } from "react";
import type { InvitationData, QuizQuestion } from "@/lib/types";
import { Countdown } from "./Countdown";
import { RsvpForm } from "./RsvpForm";
import { FundoPlayer } from "./FundoPlayer";
import { FundoHeroAnim, FUNDO_HERO_DURATION } from "./FundoHeroAnim";
import {
  FundoCelebrationAnim,
  FUNDO_CELEBRATION_DURATION,
} from "./FundoCelebrationAnim";

/* ------------------------------------------------------------------ *
 * Fundo Template
 * A playful "answer-to-enter" invite: a yes/no gate, a short guest-list
 * quiz with witty retries, a "you passed" reveal, then a clean editorial
 * invite (letter-spaced names, expandable event cards, countdown, an
 * arch-framed venue and RSVP). Palette: cream / deep navy / maroon / tan.
 * Fonts: Playfair Display (serif), Sacramento (script), Lato (body).
 * ------------------------------------------------------------------ */

const NAVY = "#243447";
const CREAM = "#f1e9dc";
const MAROON = "#5c1a2b";
const TAN = "#d8c8ab";

const SERIF = "font-[family-name:var(--font-playfair)]";
const SCRIPT = "font-[family-name:var(--font-sacramento)]";
const BODY = "font-[family-name:var(--font-lato)]";

const DEFAULT_PHOTO = "/templates/sky-hero.webp";

function fmtDate(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { long: iso, time: "" };
  return {
    long: d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

/** Best-effort Google Calendar link from free-text event fields. */
function gcalUrl(title: string, date: string, time: string, venue: string) {
  const base = "https://calendar.google.com/calendar/render?action=TEMPLATE";
  const params = new URLSearchParams({ text: title || "Wedding event" });
  if (venue) params.set("location", venue);
  const start = new Date(`${date} ${time}`);
  if (!isNaN(start.getTime())) {
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const z = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    params.set("dates", `${z(start)}/${z(end)}`);
  }
  return `${base}&${params.toString()}`;
}

type CardEvent = {
  title: string;
  date: string;
  time: string;
  venue: string;
  note: string;
};

export function FundoTemplate({
  data,
  invitationId,
  interactive = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
}) {
  const [stage, setStage] = useState<"gate" | "quiz" | "pass" | "invite">(
    "gate",
  );
  const [qIndex, setQIndex] = useState(0);
  const [reject, setReject] = useState<string | null>(null);
  const [openCard, setOpenCard] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [noDodge, setNoDodge] = useState({ x: 0, y: 0 });
  const audioRef = useRef<HTMLAudioElement>(null);

  const quiz = data.fundoQuiz || {};
  const questions: QuizQuestion[] = quiz.questions?.length
    ? quiz.questions
    : [];
  const music = data.backgroundMusic;
  const when = fmtDate(data.eventDate);
  const s = data.sections;
  const photo = data.coverImage || DEFAULT_PHOTO;

  const dress = useMemo(() => {
    const parts: string[] = [];
    if (data.dressCode?.women) parts.push(`Women: ${data.dressCode.women}`);
    if (data.dressCode?.men) parts.push(`Men: ${data.dressCode.men}`);
    return parts.join("  •  ");
  }, [data.dressCode]);

  const preEvents: CardEvent[] = (data.preEvents || []).map((e) => ({
    title: e.title,
    date: e.date,
    time: e.time,
    venue: e.location || data.venue?.name || "",
    note: "",
  }));
  const mainEvents: CardEvent[] = (data.mainEvents || []).map((e) => ({
    title: e.title,
    date: e.date,
    time: e.time,
    venue: e.venue || data.venue?.name || "",
    note: e.note || "",
  }));

  function startMusic() {
    const a = audioRef.current;
    if (a && music) {
      a.volume = 0.6;
      a.play().then(() => setMusicOn(true)).catch(() => {});
    }
  }
  function toggleMusic() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.play().then(() => setMusicOn(true)).catch(() => {});
    } else {
      a.pause();
      setMusicOn(false);
    }
  }

  function answer(qi: number, oi: number) {
    const q = questions[qi];
    if (!q) return;
    if (oi === q.correct) {
      setReject(null);
      if (qi + 1 < questions.length) setQIndex(qi + 1);
      else setStage("pass");
    } else {
      const msg =
        (q.rejects && q.rejects[oi]) ||
        "Not quite — give it another try!";
      setReject(msg);
    }
  }

  function copyDetails(ev: CardEvent) {
    const text = [
      ev.title,
      ev.date && `Date: ${ev.date}`,
      ev.time && `Time: ${ev.time}`,
      ev.venue && `Venue: ${ev.venue}`,
    ]
      .filter(Boolean)
      .join("\n");
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(ev.title);
    setTimeout(() => setCopied((c) => (c === ev.title ? null : c)), 1600);
  }

  const scrollTo = (id: string) => {
    if (typeof document !== "undefined") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  /* --------------------------- Music pill --------------------------- */
  const MusicPill = () =>
    music ? (
      <button
        onClick={toggleMusic}
        className={`fixed right-4 top-4 z-[70] flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f1e9dc] shadow-lg ${BODY}`}
        style={{ backgroundColor: NAVY }}
        aria-label={musicOn ? "Mute music" : "Play music"}
      >
        <span className="flex items-end gap-[2px]">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-[2px] rounded-full bg-[#f1e9dc]"
              style={{
                height: musicOn ? 10 : 4,
                animation: musicOn
                  ? `fundoBar 0.9s ease-in-out ${i * 0.15}s infinite`
                  : "none",
              }}
            />
          ))}
        </span>
        {musicOn ? "Music" : "Mute"}
      </button>
    ) : null;

  /* --------------------------- Event card --------------------------- */
  const EventCard = ({ ev, dark }: { ev: CardEvent; dark: boolean }) => {
    const id = `${ev.title}-${ev.time}`;
    const isOpen = openCard === id;
    const line = dark ? "rgba(241,233,220,0.22)" : "rgba(36,52,71,0.16)";
    const sub = dark ? "rgba(241,233,220,0.7)" : "rgba(36,52,71,0.6)";
    return (
      <div
        className="mx-auto w-full max-w-[26rem] overflow-hidden rounded-sm"
        style={{
          backgroundColor: dark ? "rgba(241,233,220,0.06)" : "#fffdf8",
          border: `1px solid ${line}`,
        }}
      >
        <button
          onClick={() => setOpenCard(isOpen ? null : id)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
        >
          <span>
            <span
              className={`block text-xl ${SERIF}`}
              style={{ color: dark ? CREAM : NAVY }}
            >
              {ev.title}
            </span>
            <span
              className={`text-[10px] uppercase tracking-[0.2em] ${BODY}`}
              style={{ color: sub }}
            >
              Tap for details
            </span>
          </span>
          <span className="flex items-center gap-3">
            <span
              className={`text-sm font-semibold ${BODY}`}
              style={{ color: dark ? CREAM : MAROON }}
            >
              {ev.time}
            </span>
            <span
              className={`text-xl ${SERIF}`}
              style={{ color: dark ? CREAM : NAVY }}
            >
              {isOpen ? "–" : "+"}
            </span>
          </span>
        </button>
        {isOpen && (
          <div
            className="px-5 pb-5 pt-1"
            style={{ borderTop: `1px solid ${line}` }}
          >
            <dl className={`mt-3 space-y-2 text-sm ${BODY}`}>
              {[
                ["Date", ev.date],
                ["Time", ev.time],
                ["Venue", ev.venue],
                ["Dress code", dress],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="flex gap-3">
                    <dt
                      className="w-24 shrink-0 text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: sub }}
                    >
                      {k}
                    </dt>
                    <dd style={{ color: dark ? CREAM : NAVY }}>{v}</dd>
                  </div>
                ))}
            </dl>
            {ev.note && (
              <p
                className={`mt-4 text-2xl ${SCRIPT}`}
                style={{ color: dark ? CREAM : MAROON }}
              >
                {ev.note}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() => copyDetails(ev)}
                className={`rounded-sm px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f1e9dc] ${BODY}`}
                style={{ backgroundColor: NAVY }}
              >
                {copied === ev.title ? "Copied!" : "Copy details"}
              </button>
              <a
                href={gcalUrl(ev.title, ev.date, ev.time, ev.venue)}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-sm px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f1e9dc] ${BODY}`}
                style={{ backgroundColor: MAROON }}
              >
                Add to calendar
              </a>
            </div>
          </div>
        )}
      </div>
    );
  };

  const EventGroup = ({
    eyebrow,
    title,
    events,
    dark,
  }: {
    eyebrow: string;
    title: string;
    events: CardEvent[];
    dark: boolean;
  }) =>
    events.length ? (
      <div
        className="px-5 py-14"
        style={{ backgroundColor: dark ? NAVY : TAN }}
      >
        <p
          className={`text-center text-[11px] font-semibold uppercase tracking-[0.3em] ${BODY}`}
          style={{ color: dark ? "rgba(241,233,220,0.75)" : MAROON }}
        >
          {eyebrow}
        </p>
        <h3
          className={`mt-2 text-center text-4xl uppercase tracking-wide ${SERIF}`}
          style={{ color: dark ? CREAM : NAVY }}
        >
          {title}
        </h3>
        <div className="mt-8 space-y-4">
          {events.map((ev) => (
            <EventCard key={`${ev.title}-${ev.time}`} ev={ev} dark={dark} />
          ))}
        </div>
      </div>
    ) : null;

  const initials = `${(data.groom.name || "A").trim()[0] || "A"} & ${
    (data.bride.name || "B").trim()[0] || "B"
  }`;

  return (
    <div className={`relative min-h-screen ${BODY}`} style={{ backgroundColor: CREAM }}>
      {music && (
        <audio ref={audioRef} src={music} loop preload="none" />
      )}
      {stage !== "gate" && <MusicPill />}

      {/* ===================== INVITE BODY ===================== */}
      {/* Sticky nav */}
      <nav
        className="sticky top-0 z-40 flex items-center justify-between px-5 py-3"
        style={{ backgroundColor: NAVY }}
      >
        <span className={`text-lg ${SERIF}`} style={{ color: CREAM }}>
          {initials}
        </span>
        <div className={`flex gap-5 text-sm ${BODY}`} style={{ color: "rgba(241,233,220,0.85)" }}>
          <button onClick={() => scrollTo("fundo-events")}>Events</button>
          {s.venue !== false && (
            <button onClick={() => scrollTo("fundo-venue")}>Venue</button>
          )}
          {s.rsvp && <button onClick={() => scrollTo("fundo-rsvp")}>RSVP</button>}
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 py-14 text-center" style={{ backgroundColor: CREAM }}>
        {data.fundoMonogram && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.fundoMonogram}
            alt=""
            className="mx-auto mb-6 h-28 w-28 object-contain"
          />
        )}
        {/* Interactive Remotion title sequence — tap to replay, hover to scrub. */}
        <FundoPlayer
          className="mx-auto w-full max-w-[26rem]"
          component={FundoHeroAnim}
          durationInFrames={FUNDO_HERO_DURATION}
          width={760}
          height={520}
          radius={18}
          hint="Tap to replay · hover to scrub"
          inputProps={{
            groom: data.groom.name,
            bride: data.bride.name,
            date: when.long,
            initials,
            navy: NAVY,
            cream: CREAM,
            maroon: MAROON,
          }}
        />
        {data.fundoTagline && (
          <p className={`mx-auto mt-5 max-w-sm text-lg italic ${SERIF}`} style={{ color: "rgba(36,52,71,0.75)" }}>
            {data.fundoTagline}
          </p>
        )}
        {data.venue?.name && (
          <p
            className={`mt-2 text-[11px] font-semibold uppercase tracking-[0.25em] ${BODY}`}
            style={{ color: NAVY }}
          >
            {data.venue.name}
            {data.venue.address ? `, ${data.venue.address}` : ""}
          </p>
        )}
        {/* Framed photo */}
        <div className="mt-10 flex justify-center">
          <div
            className="rotate-[-3deg] rounded-2xl bg-white p-2 shadow-xl"
            style={{ boxShadow: "0 18px 40px rgba(36,52,71,0.25)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              className="h-60 w-60 rounded-xl object-cover"
            />
          </div>
        </div>
        <button
          onClick={() => scrollTo("fundo-events")}
          className={`mt-10 rounded-sm px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#f1e9dc] ${BODY}`}
          style={{ backgroundColor: NAVY }}
        >
          See the celebrations
        </button>
      </section>

      {/* Events */}
      <div id="fundo-events">
        {s.preEvents !== false && (
          <EventGroup
            eyebrow="The pre-wedding celebrations"
            title="Before the big day"
            events={preEvents}
            dark={false}
          />
        )}
        <EventGroup
          eyebrow="The wedding"
          title={data.venue?.name || "The celebration"}
          events={mainEvents}
          dark={true}
        />
      </div>

      {/* Countdown */}
      {s.countdown && (
        <section className="px-6 py-14 text-center" style={{ backgroundColor: MAROON }}>
          <p className={`mb-6 text-[11px] font-semibold uppercase tracking-[0.3em] ${BODY}`} style={{ color: "rgba(241,233,220,0.8)" }}>
            Counting down to the celebration
          </p>
          <div className="[&_*]:!text-[#f1e9dc]">
            <Countdown eventDate={data.eventDate} variant="dark" />
          </div>
        </section>
      )}

      {/* Venue */}
      {s.venue !== false && data.venue?.name && (
        <section id="fundo-venue" className="px-6 py-16" style={{ backgroundColor: CREAM }}>
          <div
            className="mx-auto max-w-sm px-6 py-12 text-center"
            style={{
              border: "1px solid rgba(36,52,71,0.3)",
              borderRadius: "48% 48% 8px 8px / 32% 32% 8px 8px",
            }}
          >
            <svg viewBox="0 0 24 24" className="mx-auto h-8 w-8" fill="none" stroke={NAVY} strokeWidth="1.5">
              <path d="M12 21s7-6.5 7-11a7 7 0 10-14 0c0 4.5 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <h3 className={`mt-4 text-3xl uppercase tracking-wide ${SERIF}`} style={{ color: NAVY }}>
              {data.venue.name}
            </h3>
            {data.venue.address && (
              <p className={`mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] ${BODY}`} style={{ color: "rgba(36,52,71,0.65)" }}>
                {data.venue.address}
              </p>
            )}
            {data.venue.mapsUrl && (
              <div className="mt-6 flex flex-col items-center gap-3">
                <a
                  href={data.venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`rounded-sm px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f1e9dc] ${BODY}`}
                  style={{ backgroundColor: NAVY }}
                >
                  Get directions
                </a>
                <a
                  href={data.venue.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-sm underline ${BODY}`}
                  style={{ color: NAVY }}
                >
                  Open in Google Maps
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* RSVP */}
      {s.rsvp && (
        <section id="fundo-rsvp" className="px-6 py-16" style={{ backgroundColor: TAN }}>
          <h3 className={`text-center text-4xl uppercase tracking-wide ${SERIF}`} style={{ color: NAVY }}>
            {data.rsvpHeading || "We're saving you a spot."}
          </h3>
          <p className={`mx-auto mt-3 max-w-sm text-center ${BODY}`} style={{ color: "rgba(36,52,71,0.75)" }}>
            {data.rsvpIntro ||
              "Now that you've passed the guest-list test, let us know you're coming!"}
          </p>
          <div className="mx-auto mt-8 max-w-md">
            <RsvpForm invitationId={invitationId} interactive={interactive} variant="light" />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="px-6 py-16 text-center" style={{ backgroundColor: NAVY }}>
        <div
          className="mx-auto flex h-24 w-20 items-center justify-center"
          style={{
            border: "1px solid rgba(241,233,220,0.4)",
            borderRadius: "48% 48% 8px 8px / 60% 60% 8px 8px",
            backgroundColor: CREAM,
          }}
        >
          <span className={`text-2xl ${SERIF}`} style={{ color: NAVY }}>
            {initials}
          </span>
        </div>
        <p className={`mt-6 text-2xl uppercase tracking-wide ${SERIF}`} style={{ color: CREAM }}>
          {data.closingMessage || "And that's how the story goes…"}
        </p>
      </footer>

      {/* ===================== GATE OVERLAY ===================== */}
      {stage === "gate" && (
        <div
          className="fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[30rem] -translate-x-1/2 flex-col items-center justify-center px-8 text-center"
          style={{ backgroundColor: NAVY }}
        >
          <div className="rotate-[-4deg] rounded-2xl bg-white p-2 shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" className="h-44 w-44 rounded-xl object-cover" />
          </div>
          <p className={`mt-7 text-3xl ${SCRIPT}`} style={{ color: CREAM }}>
            {data.groom.name} &amp; {data.bride.name}
          </p>
          <h1 className={`mt-4 text-4xl leading-tight ${SERIF}`} style={{ color: CREAM }}>
            {quiz.introLine || "Want to come to our wedding?"} 💍
          </h1>
          <div className="mt-8 flex items-center gap-4">
            <button
              onClick={() => {
                startMusic();
                setStage(questions.length ? "quiz" : "invite");
              }}
              className={`rounded-sm px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#f1e9dc] ${BODY}`}
              style={{ backgroundColor: MAROON }}
            >
              Yes! Obviously.
            </button>
            <button
              onMouseEnter={() =>
                setNoDodge({
                  x: (Math.random() - 0.5) * 120,
                  y: (Math.random() - 0.5) * 60,
                })
              }
              onClick={() =>
                setNoDodge({
                  x: (Math.random() - 0.5) * 120,
                  y: (Math.random() - 0.5) * 60,
                })
              }
              className={`rounded-sm border px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition-transform ${BODY}`}
              style={{
                borderColor: "rgba(241,233,220,0.5)",
                color: CREAM,
                transform: `translate(${noDodge.x}px, ${noDodge.y}px)`,
              }}
            >
              No
            </button>
          </div>
        </div>
      )}

      {/* ===================== QUIZ OVERLAY ===================== */}
      {stage === "quiz" && questions[qIndex] && (
        <div
          className="fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[30rem] -translate-x-1/2 flex-col items-center justify-center px-7 text-center"
          style={{ backgroundColor: CREAM }}
        >
          {/* Progress */}
          <div className="mb-8 flex items-center justify-center gap-2">
            <span className={`text-sm ${BODY}`} style={{ color: MAROON }}>
              {qIndex + 1}/{questions.length}
            </span>
            {questions.map((_, i) => (
              <span
                key={i}
                className="h-[2px] w-7 rounded-full"
                style={{ backgroundColor: i <= qIndex ? MAROON : "rgba(92,26,43,0.25)" }}
              />
            ))}
          </div>
          <h2 className={`text-3xl leading-snug ${SERIF}`} style={{ color: NAVY }}>
            {questions[qIndex].question}
          </h2>
          <div className="mt-8 w-full max-w-sm space-y-4">
            {questions[qIndex].options.map((opt, oi) => (
              <button
                key={oi}
                onClick={() => answer(qIndex, oi)}
                className={`block w-full px-5 py-4 text-left text-base ${BODY}`}
                style={{
                  backgroundColor: "#fffdf8",
                  border: "1px solid rgba(36,52,71,0.2)",
                  color: NAVY,
                }}
              >
                {opt}
              </button>
            ))}
          </div>

          {/* Reject modal */}
          {reject && (
            <div className="absolute inset-0 z-[61] flex items-center justify-center bg-[rgba(36,52,71,0.45)] px-8">
              <div
                className="w-full max-w-xs px-7 py-8 text-center"
                style={{ backgroundColor: MAROON, border: "1px solid rgba(241,233,220,0.35)" }}
              >
                <p className={`text-xl italic ${SERIF}`} style={{ color: CREAM }}>
                  {reject}
                </p>
                <button
                  onClick={() => setReject(null)}
                  className={`mt-6 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] ${BODY}`}
                  style={{ backgroundColor: CREAM, color: MAROON }}
                >
                  Try again
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== PASS OVERLAY ===================== */}
      {stage === "pass" && (
        <div
          className="fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[30rem] -translate-x-1/2 flex-col items-center justify-center px-8 text-center"
          style={{ backgroundColor: MAROON }}
        >
          {/* Interactive Remotion celebration burst — tap to replay, hover to scrub. */}
          <FundoPlayer
            className="w-full max-w-[22rem]"
            component={FundoCelebrationAnim}
            durationInFrames={FUNDO_CELEBRATION_DURATION}
            width={620}
            height={520}
            radius={16}
            hint="Tap to replay"
            inputProps={{
              title: quiz.passTitle || "You passed!",
              script: quiz.passScript || "You're officially invited.",
              cream: CREAM,
              maroon: MAROON,
              gold: "#d9b25f",
            }}
          />
          <p className={`mx-auto mt-5 max-w-xs ${BODY}`} style={{ color: "rgba(241,233,220,0.85)" }}>
            {quiz.passMessage ||
              "Clearly you have the right priorities. We've saved you a seat."}
          </p>
          <button
            onClick={() => setStage("invite")}
            className={`mt-8 px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${BODY}`}
            style={{ backgroundColor: CREAM, color: MAROON }}
          >
            Reveal the invite
          </button>
        </div>
      )}
    </div>
  );
}
