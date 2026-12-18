import { Fragment, type CSSProperties, type ReactNode } from "react";

/**
 * Turns line-break markers inside a plain-text value into real <br/> breaks so
 * single-line inputs can produce multi-line output. Recognised markers: an
 * actual newline, the typed token "\n", or the typed token "/n" (surrounding
 * spaces are absorbed). Non-string children pass through untouched.
 */
const BREAK_RE = /\s*(?:\r?\n|\\n|\/n)\s*/;

export function withLineBreaks(children: ReactNode): ReactNode {
  if (typeof children !== "string") return children;
  const parts = children.split(BREAK_RE);
  if (parts.length === 1) return children;
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {p}
    </Fragment>
  ));
}

export type TextStyle = {
  /** Size step (± integer); each step ≈ 8% relative to the element's base size. */
  size?: number;
  bold?: boolean;
  /** "default" | "serif" | "script" | "sans" */
  font?: string;
  /** Hex color. */
  color?: string;
};

const FONT_MAP: Record<string, string | undefined> = {
  default: undefined,
  serif: "var(--font-cormorant), Georgia, serif",
  script: "var(--font-script), 'Pinyon Script', cursive",
  sans: "var(--font-inter), system-ui, sans-serif",
  playfair: "var(--font-playfair), Georgia, serif",
  lora: "var(--font-lora), Georgia, serif",
  greatvibes: "var(--font-greatvibes), cursive",
  dancing: "var(--font-dancing), cursive",
  montserrat: "var(--font-montserrat), system-ui, sans-serif",
  rounded: "var(--font-festive), system-ui, sans-serif",
  devanagari: "var(--font-deva), serif",
};

/** Font options for the editor selector (value → label). */
export const FONT_OPTIONS: { value: string; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "serif", label: "Cormorant (serif)" },
  { value: "playfair", label: "Playfair (serif)" },
  { value: "lora", label: "Lora (serif)" },
  { value: "script", label: "Pinyon (script)" },
  { value: "greatvibes", label: "Great Vibes (script)" },
  { value: "dancing", label: "Dancing (script)" },
  { value: "sans", label: "Inter (sans)" },
  { value: "montserrat", label: "Montserrat (sans)" },
  { value: "rounded", label: "Baloo (rounded)" },
  { value: "devanagari", label: "Devanagari" },
];

/**
 * Applies per-field text styling (size/bold/font/color) on top of whatever base
 * styling the element already has. Size is relative (em), so it scales from the
 * element's existing Tailwind size rather than replacing it.
 */
export function StyledText({
  s,
  children,
}: {
  s?: TextStyle;
  children: ReactNode;
}) {
  const content = withLineBreaks(children);
  if (!s || (!s.size && !s.bold && !s.font && !s.color)) return <>{content}</>;
  const style: CSSProperties = {
    fontSize: s.size ? `${(1 + s.size * 0.08).toFixed(3)}em` : undefined,
    fontWeight: s.bold ? 700 : undefined,
    fontFamily: s.font ? FONT_MAP[s.font] : undefined,
    color: s.color || undefined,
  };
  return <span style={style}>{content}</span>;
}
