"use client";

import { useRef, useState } from "react";
import type { InvitationData } from "@/lib/types";
import { Countdown } from "./Countdown";
import { RsvpForm } from "./RsvpForm";
import { EnvelopeReveal } from "./EnvelopeReveal";
import { StyledText } from "./StyledText";

/**
 * Udaipur Royal — a cinematic, dusk-palette royal Indian wedding template.
 * An ivory envelope + gold wax-seal cover opens onto a dusk sky with floating
 * lanterns and fireworks, then flows through an invite + countdown, arch-topped
 * "celebration" cards on deep teal, venue, dress code, a "send a wish" lantern
 * release, RSVP and a closing footer. Reuses the shared data model.
 */

const T = {
  en: {
    invited: "You are invited",
    tapSeal: "Tap the seal to open",
    scroll: "Scroll to enter",
    invite: "Invite",
    celebrations: "The Celebrations",
    jumpTo: "Jump to",
    venue: "Venue",
    viewMaps: "View on Google Maps",
    dressCode: "Dress Code",
    women: "Women",
    men: "Men",
    saveDate: "Save the Dates",
    shareWhatsapp: "Share on WhatsApp",
    counting: "Counting down",
    sendWish: "Send a wish to",
    wishHint: "Write a few words and set your lantern free over the lake.",
    yourWish: "Your wish",
    release: "Release your lantern",
    wishStays: "Your wish stays on your phone.",
    rsvp: "RSVP",
    celebrate: "We can't wait to celebrate with you.",
    createdBy: "Created with Gathbandhan",
  },
  ar: {
    invited: "أنتم مدعوون",
    tapSeal: "انقر على الختم للفتح",
    scroll: "مرر للدخول",
    invite: "دعوة",
    celebrations: "الاحتفالات",
    jumpTo: "انتقل إلى",
    venue: "المكان",
    viewMaps: "عرض على خرائط جوجل",
    dressCode: "قواعد اللباس",
    women: "النساء",
    men: "الرجال",
    saveDate: "احفظ التواريخ",
    shareWhatsapp: "المشاركة على واتساب",
    counting: "العد التنازلي",
    sendWish: "أرسل أمنية إلى",
    wishHint: "اكتب بضع كلمات وأطلق فانوسك فوق البحيرة.",
    yourWish: "أمنيتك",
    release: "أطلق فانوسك",
    wishStays: "تبقى أمنيتك على هاتفك.",
    rsvp: "تأكيد الحضور",
    celebrate: "لا يسعنا الانتظار للاحتفال معكم.",
    createdBy: "صُنع باستخدام Gathbandhan",
  },
};

function initial(name: string) {
  return (name || "").trim().charAt(0).toUpperCase() || "•";
}

function fmtLong(eventDate: string) {
  const d = new Date(eventDate);
  if (isNaN(d.getTime())) return eventDate;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function fmtParts(eventDate: string) {
  const d = new Date(eventDate);
  if (isNaN(d.getTime())) return { day: "", date: eventDate, time: "" };
  return {
    day: d.toLocaleDateString("en-US", { weekday: "long" }),
    date: d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

export function UdaipurRoyalTemplate({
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
  const [wishText, setWishText] = useState("");
  const [wishes, setWishes] = useState<{ id: number; left: number }[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const t = T[lang];
  const music = data.backgroundMusic;
  const s = data.sections;
  const fs = (k: string) => data.fieldStyles?.[k];

  const groom = data.groom.name;
  const bride = data.bride.name;
  const monogram = `${initial(groom)} & ${initial(bride)}`;
  const sealMono = `${initial(groom)}&${initial(bride)}`;
  const when = fmtParts(data.eventDate);
  const hashtag =
    data.footerSecondary?.trim() ||
    `#${groom.replace(/\s+/g, "")}Weds${bride.replace(/\s+/g, "")}`;

  function openInvite() {
    setOpened(true);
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
  function releaseWish() {
    if (!wishText.trim()) return;
    const id = Date.now();
    setWishes((w) => [...w, { id, left: 30 + Math.random() * 40 }]);
    setWishText("");
    setTimeout(() => setWishes((w) => w.filter((x) => x.id !== id)), 7000);
  }

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : "";
  const waLink = `https://wa.me/?text=${encodeURIComponent(
    `${groom} & ${bride} — ${fmtLong(data.eventDate)}. ${shareUrl}`,
  )}`;

  // Ambient dusk lanterns (static scatter, gentle float).
  const lanterns = [
    { l: 8, t: 20, d: 0, s: 1 },
    { l: 18, t: 55, d: 1.2, s: 0.8 },
    { l: 30, t: 35, d: 0.5, s: 1.1 },
    { l: 44, t: 68, d: 2, s: 0.9 },
    { l: 58, t: 28, d: 0.8, s: 1 },
    { l: 70, t: 60, d: 1.6, s: 0.85 },
    { l: 82, t: 40, d: 0.3, s: 1.15 },
    { l: 90, t: 72, d: 2.4, s: 0.8 },
    { l: 50, t: 80, d: 1, s: 0.95 },
    { l: 24, t: 82, d: 1.9, s: 0.75 },
  ];

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="relative min-h-screen bg-[#f6efe1] text-[#3a2a1c]"
    >
      {/* Released wish lanterns float over everything */}
      {wishes.map((w) => (
        <span
          key={w.id}
          className="udaipur-wish"
          style={{ left: `${w.left}%`, bottom: "12%" }}
        />
      ))}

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
      {opened && music && (
        <button
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Mute music" : "Play music"}
          className="fixed bottom-5 right-[max(1.25rem,calc(50vw-15rem+1.25rem))] z-[65] flex h-12 w-12 items-center justify-center rounded-full border border-[#c89b3c]/70 bg-[#f6efe1]/90 text-[#6d1028] shadow-lg transition hover:bg-[#f6efe1]"
        >
          {musicPlaying ? "🔊" : "🔈"}
        </button>
      )}

      {/* ---------- Cover: ivory envelope + gold wax seal ---------- */}
      {!opened && (
        <button
          onClick={openInvite}
          aria-label="Open invitation"
          className="fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[30rem] -translate-x-1/2 flex-col items-center justify-center px-8 text-center"
          style={{
            background:
              "radial-gradient(130% 90% at 50% 10%, #fbf6ec 0%, #efe6d4 60%, #e6dcc6 100%)",
          }}
        >
          <div
            className="pointer-events-none absolute inset-6 rounded-[18px] border border-[#c89b3c]/35"
            style={{ boxShadow: "inset 0 0 0 1px rgba(200,155,60,0.18)" }}
          />
          <p className="mb-6 text-[0.7rem] uppercase tracking-[0.4em] text-[#a67c3d]">
            {t.invited}
          </p>
          <p className="mb-8 font-display text-2xl italic text-[#6d1028]">
            Dear Guest
          </p>
          {/* Wax seal */}
          <span className="relative flex h-32 w-32 items-center justify-center motion-safe:animate-breathe">
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 38% 32%, #e7b964 0%, #c89b3c 45%, #9a6f26 100%)",
                boxShadow:
                  "0 10px 24px rgba(120,80,20,0.4), inset 0 2px 6px rgba(255,235,180,0.6)",
                clipPath:
                  "polygon(50% 0, 63% 10%, 80% 6%, 86% 22%, 100% 32%, 92% 48%, 99% 64%, 84% 72%, 82% 90%, 64% 88%, 50% 100%, 36% 88%, 18% 90%, 16% 72%, 1% 64%, 8% 48%, 0 32%, 14% 22%, 20% 6%, 37% 10%)",
              }}
            />
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#8a6120]/40 bg-[#c89b3c]">
              <span className="font-display text-xl font-semibold tracking-wide text-[#5a3a12]">
                {monogram}
              </span>
            </span>
          </span>
          <span className="mt-10 rounded-full border border-[#c89b3c]/60 bg-[#f6efe1]/70 px-6 py-2 text-[0.7rem] uppercase tracking-[0.3em] text-[#6d1028]">
            {data.coverText || t.tapSeal}
          </span>
        </button>
      )}

      {/* ---------- Hero: dusk sky, lanterns, fireworks ---------- */}
      <section className="udaipur-dusk relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
        {/* fireworks */}
        <span className="udaipur-firework" style={{ left: "10%", top: "14%" }} />
        <span
          className="udaipur-firework"
          style={{ right: "8%", top: "22%", animationDelay: "1.6s" }}
        />
        <span
          className="udaipur-firework"
          style={{ left: "60%", top: "8%", animationDelay: "2.6s" }}
        />
        {/* lanterns */}
        {lanterns.map((ln, i) => (
          <span
            key={i}
            className="udaipur-lantern"
            style={{
              left: `${ln.l}%`,
              top: `${ln.t}%`,
              transform: `scale(${ln.s})`,
              animationDelay: `${ln.d}s`,
            }}
          />
        ))}

        <div className="relative z-10 flex flex-col items-center">
          <h1 className="flex flex-col items-center gap-1 font-display text-5xl leading-tight text-[#f7ecd4] sm:text-6xl">
            <StyledText s={fs("groom.name")}>{groom}</StyledText>
            <span className="font-script text-4xl text-[#e7b964]">&amp;</span>
            <StyledText s={fs("bride.name")}>{bride}</StyledText>
          </h1>
          <span className="mt-7 rounded-full border border-[#e7b964]/50 bg-black/20 px-6 py-2 text-xs uppercase tracking-[0.3em] text-[#f7ecd4]">
            {fmtLong(data.eventDate)}
          </span>
          <div className="animate-bob absolute -bottom-24 flex flex-col items-center text-[#f7ecd4]/80">
            <span className="text-[10px] uppercase tracking-[0.3em]">
              {t.scroll}
            </span>
            <span className="text-lg">⌄</span>
          </div>
        </div>
      </section>

      {/* ---------- Invite + countdown ---------- */}
      <section className="relative px-7 py-16 text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-[#a67c3d]">
          {t.invite}
        </p>
        <h2 className="mt-3 font-display text-4xl text-[#6d1028]">
          {groom} &amp; {bride}
        </h2>
        <OrnRule />
        {data.welcomeMessage && (
          <p className="mx-auto max-w-md font-display text-lg italic leading-relaxed text-[#5a4a38]">
            <StyledText s={fs("welcomeMessage")}>
              {data.welcomeMessage}
            </StyledText>
          </p>
        )}
        <p className="mt-6 text-sm uppercase tracking-[0.2em] text-[#a67c3d]">
          {fmtLong(data.eventDate)}
        </p>
        {s.venue !== false && (data.venue.name || data.venue.address) && (
          <p className="mt-1 text-sm uppercase tracking-[0.2em] text-[#5a4a38]/70">
            {[data.venue.name, data.venue.address].filter(Boolean).join(" · ")}
          </p>
        )}

        {s.countdown && (
          <div className="mt-8">
            <Countdown eventDate={data.eventDate} variant="light" />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#0f5148] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#f6efe1] shadow hover:bg-[#0c423b]"
          >
            {t.shareWhatsapp}
          </a>
        </div>
        <p className="mt-5 font-script text-3xl text-[#c89b3c]">{hashtag}</p>
      </section>

      {/* ---------- Save the date (envelope-opening reveal) ---------- */}
      {s.scratch && (
        <section className="bg-[#f0e6d2] px-7 py-16 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-[#a67c3d]">
            {t.saveDate}
          </p>
          <OrnRule />
          <EnvelopeReveal
            dateLabel={when.date}
            dayLabel={when.day}
            timeLabel={when.time}
            monogram={sealMono}
            names={`${groom} & ${bride}`}
          />
        </section>
      )}

      {/* ---------- The Celebrations (arch cards on teal) ---------- */}
      {data.mainEvents.length > 0 && (
        <section className="bg-[#0f5148] px-6 py-16 text-center text-[#f6efe1]">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.4em] text-[#e7b964]">
              {t.celebrations}
            </p>
            <p className="mt-2 font-display text-lg italic text-[#f6efe1]/70">
              {t.jumpTo}
            </p>
          </div>
          <div className="flex flex-col gap-6">
            {data.mainEvents.map((ev, i) => (
              <div
                key={i}
                className="mx-auto w-full max-w-sm rounded-t-[120px] border border-[#e7b964]/40 bg-[#f6efe1] px-6 pb-8 pt-14 text-center text-[#0f5148] shadow-[0_18px_40px_rgba(0,0,0,0.25)]"
                style={ev.cardColor ? { backgroundColor: ev.cardColor } : undefined}
              >
                <h3 className="font-display text-3xl italic">
                  <StyledText s={fs(`mainEvents.${i}.title`)}>
                    {ev.title}
                  </StyledText>
                </h3>
                <span className="mx-auto my-3 block h-px w-12 bg-[#c89b3c]" />
                {(ev.day || ev.date || ev.time) && (
                  <p className="text-sm tracking-wide text-[#3a2a1c]">
                    {[ev.day, ev.date, ev.time].filter(Boolean).join(" · ")}
                  </p>
                )}
                {ev.venue && (
                  <p className="mt-1 text-sm text-[#5a4a38]">
                    {ev.venueMapUrl ? (
                      <a
                        href={ev.venueMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-dotted underline-offset-4"
                      >
                        📍 {ev.venue}
                      </a>
                    ) : (
                      <>📍 {ev.venue}</>
                    )}
                  </p>
                )}
                {ev.note && (
                  <p className="mt-2 font-display text-base italic text-[#5a4a38]">
                    <StyledText s={fs(`mainEvents.${i}.note`)}>
                      {ev.note}
                    </StyledText>
                  </p>
                )}
                {ev.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ev.image}
                    alt={ev.title}
                    loading="lazy"
                    className="mt-5 w-full rounded-2xl object-cover"
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Venue ---------- */}
      {s.venue !== false && (
        <section className="px-7 py-16 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-[#a67c3d]">
            {t.venue}
          </p>
          <OrnRule />
          <p className="font-script text-4xl text-[#6d1028]">{data.venue.name}</p>
          <p className="mt-2 text-[#5a4a38]/80">{data.venue.address}</p>
          {data.venue.mapsUrl && (
            <a
              href={data.venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block rounded-full border border-[#0f5148] px-6 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0f5148] hover:bg-[#0f5148] hover:text-[#f6efe1]"
            >
              📍 {t.viewMaps}
            </a>
          )}
        </section>
      )}

      {/* ---------- Dress code ---------- */}
      {s.dressCode && (data.dressCode.women || data.dressCode.men) && (
        <section className="bg-[#f0e6d2] px-7 py-14 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-[#a67c3d]">
            {t.dressCode}
          </p>
          <OrnRule />
          <div className="mx-auto grid max-w-md gap-4 sm:grid-cols-2">
            {data.dressCode.women && (
              <div className="rounded-2xl border border-[#c89b3c]/30 bg-[#f6efe1] p-5">
                <p className="font-script text-2xl text-[#6d1028]">{t.women}</p>
                <p className="mt-1 text-sm text-[#5a4a38]">
                  {data.dressCode.women}
                </p>
              </div>
            )}
            {data.dressCode.men && (
              <div className="rounded-2xl border border-[#c89b3c]/30 bg-[#f6efe1] p-5">
                <p className="font-script text-2xl text-[#6d1028]">{t.men}</p>
                <p className="mt-1 text-sm text-[#5a4a38]">
                  {data.dressCode.men}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ---------- Send a wish (lantern release) ---------- */}
      <section className="udaipur-dusk relative overflow-hidden px-7 py-16 text-center text-[#f7ecd4]">
        <span className="udaipur-lantern" style={{ left: "14%", top: "18%" }} />
        <span
          className="udaipur-lantern"
          style={{ right: "16%", top: "26%", animationDelay: "1.4s" }}
        />
        <p className="text-xs uppercase tracking-[0.3em] text-[#e7b964]">
          {t.sendWish}
        </p>
        <p className="mt-2 font-script text-4xl text-[#f7ecd4]">
          {groom}&amp;{bride}
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm text-[#f7ecd4]/80">
          {t.wishHint}
        </p>
        <div className="mx-auto mt-6 max-w-sm">
          <label className="mb-1 block text-left text-[0.65rem] uppercase tracking-[0.25em] text-[#e7b964]">
            {t.yourWish}
          </label>
          <textarea
            value={wishText}
            maxLength={80}
            onChange={(e) => setWishText(e.target.value)}
            rows={2}
            className="w-full resize-none rounded-xl border border-[#e7b964]/40 bg-black/20 px-3 py-2 text-sm text-[#f7ecd4] outline-none placeholder:text-[#f7ecd4]/40 focus:border-[#e7b964]"
            placeholder="…"
          />
          <div className="mt-1 text-right text-[0.65rem] text-[#f7ecd4]/50">
            {wishText.length}/80
          </div>
          <button
            type="button"
            onClick={releaseWish}
            disabled={!wishText.trim()}
            className="mt-2 w-full rounded-full bg-[#c89b3c] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#3a2a1c] shadow transition hover:bg-[#d8ab4c] disabled:opacity-50"
          >
            {t.release}
          </button>
          <p className="mt-3 text-[0.65rem] text-[#f7ecd4]/55">{t.wishStays}</p>
        </div>
      </section>

      {/* ---------- RSVP ---------- */}
      {s.rsvp && (
        <section className="px-7 py-16 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-[#a67c3d]">
            {t.rsvp}
          </p>
          <h2 className="mt-2 font-display text-4xl text-[#6d1028]">
            <StyledText s={fs("rsvpHeading")}>
              {data.rsvpHeading || "Will you be there?"}
            </StyledText>
          </h2>
          <OrnRule />
          {data.rsvpIntro && (
            <p className="mx-auto mb-7 max-w-md text-[#5a4a38]/80">
              <StyledText s={fs("rsvpIntro")}>{data.rsvpIntro}</StyledText>
            </p>
          )}
          <div className="mx-auto max-w-md">
            <RsvpForm
              invitationId={invitationId}
              interactive={interactive}
              variant="light"
            />
          </div>
        </section>
      )}

      {/* ---------- Footer ---------- */}
      <footer className="udaipur-dusk relative overflow-hidden px-7 pb-12 pt-16 text-center text-[#f7ecd4]">
        <span className="udaipur-lantern" style={{ left: "20%", top: "16%" }} />
        <span
          className="udaipur-lantern"
          style={{ right: "22%", top: "22%", animationDelay: "1.1s" }}
        />
        <p className="text-xs uppercase tracking-[0.4em] text-[#e7b964]">
          {data.footerEyebrow || "With love"}
        </p>
        <h2 className="mt-3 font-display text-4xl text-[#f7ecd4]">
          <StyledText s={fs("footerHeading")}>
            {data.footerHeading || "See you at the wedding"}
          </StyledText>
        </h2>
        <p className="mx-auto mt-4 max-w-md font-display text-lg italic text-[#f7ecd4]/85">
          <StyledText s={fs("closingMessage")}>
            {data.closingMessage || t.celebrate}
          </StyledText>
        </p>
        <p className="mt-8 font-script text-5xl text-[#e7b964]">{groom}</p>
        <p className="my-1 font-script text-3xl text-[#f7ecd4]/70">&amp;</p>
        <p className="font-script text-5xl text-[#e7b964]">{bride}</p>
        {data.footerNote && (
          <p className="mt-6 text-sm text-[#f7ecd4]/70">
            <StyledText s={fs("footerNote")}>{data.footerNote}</StyledText>
          </p>
        )}
        {!data.hideBranding && (
          <p className="mt-10 text-[0.65rem] uppercase tracking-[0.3em] text-[#f7ecd4]/55">
            {data.creditInstagram ? (
              <a
                href={data.creditInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#e7b964]"
              >
                {data.creditText || t.createdBy}
              </a>
            ) : (
              data.creditText || t.createdBy
            )}
          </p>
        )}
      </footer>
    </div>
  );
}

/** Thin gold rule with a central diamond. */
function OrnRule() {
  return (
    <div className="my-4 flex items-center justify-center gap-2 text-[#c89b3c]">
      <span className="h-px w-10 bg-[#c89b3c]/50" />
      <span className="text-xs">◆</span>
      <span className="h-px w-10 bg-[#c89b3c]/50" />
    </div>
  );
}
