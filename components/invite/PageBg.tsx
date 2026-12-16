import type { CSSProperties } from "react";

/**
 * Fixed full-page background image that sits behind all content (parallax-style),
 * with a readability scrim on top. Rendered only when a `body` background is set.
 */
export function PageBgLayer({
  url,
  scrim = "rgba(0,0,0,0.25)",
}: {
  url?: string;
  scrim?: string;
}) {
  if (!url) return null;
  return (
    <div className="fixed inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: `url("${url}")` }} aria-hidden>
      <div className="absolute inset-0" style={{ background: scrim }} />
    </div>
  );
}

/**
 * Inline style for a single section/hero/footer that should use an image
 * background (cover) with a tint overlay layered on top for legibility.
 */
export function sectionImgStyle(
  url?: string,
  overlay = "rgba(0,0,0,0.35)"
): CSSProperties | undefined {
  if (!url) return undefined;
  return {
    backgroundImage: `linear-gradient(${overlay}, ${overlay}), url("${url}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}
