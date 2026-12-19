import type { InvitationData } from "@/lib/types";
import { StyledText, type TextStyle } from "./StyledText";

type Variant = "heritage" | "sky";

const VARIANTS: Record<
  Variant,
  {
    section: string;
    card: string;
    title: string;
    note: string;
    accent: string;
    date: string;
    time: string;
  }
> = {
  heritage: {
    section: "bg-cream-deep/50",
    card: "border-heritage-gold/40 bg-[#F1E5DA] shadow-[0_12px_44px_rgba(90,70,30,0.14)]",
    title: "text-forest",
    note: "text-forest/75",
    accent: "text-heritage-gold",
    date: "text-forest",
    time: "text-forest",
  },
  sky: {
    section: "",
    card: "border-[#9bb4cf]/50 bg-[#eaf2fb] shadow-[0_12px_44px_rgba(63,91,120,0.16)]",
    title: "text-[#3f5b78]",
    note: "text-[#3f5b78]/75",
    accent: "text-[#7fa0c4]",
    date: "text-[#3f5b78]",
    time: "text-[#3f5b78]",
  },
};

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

/**
 * One function/event as its own full-screen slide: details at the top in a
 * tinted container, with a large photo filling the bottom edge-to-edge and
 * softly masked so it blends into the card (the doorsofjoy layout). The
 * `variant` picks the palette so it fits each template's theme.
 */
export function FunctionSlide({
  ev,
  variant = "heritage",
  preTitleStyle,
  titleStyle,
  venueStyle,
  dayStyle,
  dateStyle,
  timeStyle,
  noteStyle,
}: {
  ev: InvitationData["mainEvents"][number];
  variant?: Variant;
  preTitleStyle?: TextStyle;
  titleStyle?: TextStyle;
  venueStyle?: TextStyle;
  dayStyle?: TextStyle;
  dateStyle?: TextStyle;
  timeStyle?: TextStyle;
  noteStyle?: TextStyle;
}) {
  const v = VARIANTS[variant];
  const d = new Date(ev.date);
  const valid = !isNaN(d.getTime());
  const dayNum = valid ? d.getDate() : null;
  const monthYear = valid
    ? d.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "";
  const weekday =
    ev.day || (valid ? d.toLocaleDateString("en-US", { weekday: "long" }) : "");

  return (
    <section className={`items-center px-5 py-12 ${v.section}`}>
      <div
        className={`mx-auto w-full max-w-md overflow-hidden rounded-[28px] border ${v.card}`}
        style={ev.cardColor ? { backgroundColor: ev.cardColor } : undefined}
      >
        <div className="reveal-seq px-7 pt-10 text-center">
          {ev.preTitle && (
            <p
              className={`mb-2 font-display text-sm uppercase tracking-[0.2em] ${v.accent}`}
            >
              <StyledText s={preTitleStyle}>{ev.preTitle}</StyledText>
            </p>
          )}
          <h2
            className={`font-display text-4xl font-semibold uppercase leading-tight tracking-wide ${v.title}`}
          >
            <StyledText s={titleStyle}>{ev.title}</StyledText>
          </h2>
          {ev.note && (
            <p
              className={`mt-3 font-display text-lg italic leading-relaxed ${v.note}`}
            >
              <StyledText s={noteStyle}>{ev.note}</StyledText>
            </p>
          )}
          {weekday && (
            <p className={`mt-6 font-display text-lg italic ${v.accent}`}>
              <StyledText s={dayStyle}>{weekday}</StyledText>
            </p>
          )}
          {dayNum != null ? (
            <p className={`font-display text-6xl leading-none ${v.date}`}>
              <StyledText s={dateStyle}>
                {dayNum}
                <sup className="align-super text-xl">{ordinal(dayNum)}</sup>
              </StyledText>
            </p>
          ) : (
            <p className={`font-display text-2xl ${v.date}`}>
              <StyledText s={dateStyle}>{ev.date}</StyledText>
            </p>
          )}
          {monthYear && (
            <p className={`mt-1 font-display text-base italic ${v.accent}`}>
              <StyledText s={dateStyle}>{monthYear}</StyledText>
            </p>
          )}
          {ev.time && (
            <p className={`mt-4 text-xl tracking-[0.25em] ${v.time}`}>
              <StyledText s={timeStyle}>{ev.time}</StyledText>
            </p>
          )}
          {ev.venue && (
            <p className={`mt-3 font-display text-lg ${v.accent}`}>
              📍{" "}
              {ev.venueMapUrl ? (
                <a
                  href={ev.venueMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-dotted underline-offset-4 transition-opacity hover:opacity-70"
                >
                  <StyledText s={venueStyle}>{ev.venue}</StyledText>
                </a>
              ) : (
                <StyledText s={venueStyle}>{ev.venue}</StyledText>
              )}
            </p>
          )}
        </div>
        {ev.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ev.image}
            alt={ev.title}
            loading="lazy"
            decoding="async"
            className="mt-2 w-full object-cover [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,#000_30%)] [mask-image:linear-gradient(to_bottom,transparent_0%,#000_30%)]"
          />
        )}
      </div>
    </section>
  );
}
