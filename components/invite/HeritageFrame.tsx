/**
 * Ornate gold cartouche frame used behind the Punjabi Virasat hero.
 * The outline + fill stretch to fill the parent (preserveAspectRatio="none"),
 * while non-scaling strokes keep the gold border a constant weight at any size.
 * Content is rendered on top, padded well inside the border.
 */
export function HeritageFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 400 740"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hf-g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f3dc9c" />
            <stop offset=".3" stopColor="#c89a3c" />
            <stop offset=".55" stopColor="#f1d995" />
            <stop offset=".8" stopColor="#b98a2e" />
            <stop offset="1" stopColor="#ecd28e" />
          </linearGradient>
          <radialGradient id="hf-g2" cx=".5" cy=".42" r=".7">
            <stop offset="0" stopColor="#fffaf3" />
            <stop offset=".65" stopColor="#fbeee6" />
            <stop offset="1" stopColor="#f6ddd3" />
          </radialGradient>
          <filter id="hf-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <path
            id="hf-shape"
            d="M200,24 C214,46 236,52 256,50 C288,47 314,62 318,96 C320,112 328,122 338,130 C366,152 388,250 388,370 C388,490 366,588 338,610 C328,618 320,628 318,644 C314,678 288,693 256,690 C236,688 214,694 200,716 C186,694 164,688 144,690 C112,693 86,678 82,644 C80,628 72,618 62,610 C34,588 12,490 12,370 C12,250 34,152 62,130 C72,122 80,112 82,96 C86,62 112,47 144,50 C164,52 186,46 200,24 Z"
          />
          <clipPath id="hf-clip">
            <use href="#hf-shape" />
          </clipPath>
          <g id="hf-fin" fill="url(#hf-g1)" stroke="#a97f2c" strokeWidth=".6">
            <path d="M0,-34 C7,-20 7,-9 0,2 C-7,-9 -7,-20 0,-34Z" />
            <path d="M3,2 C8,-14 22,-18 30,-8 C23,-11 14,-7 9,6Z" />
            <path d="M-3,2 C-8,-14 -22,-18 -30,-8 C-23,-11 -14,-7 -9,6Z" />
            <path
              d="M10,9 C22,3 34,10 42,2"
              fill="none"
              stroke="url(#hf-g1)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M-10,9 C-22,3 -34,10 -42,2"
              fill="none"
              stroke="url(#hf-g1)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="0" cy="11" r="4.6" fill="#fffaf0" />
          </g>
          <path
            id="hf-star"
            fill="url(#hf-g1)"
            stroke="#a97f2c"
            strokeWidth=".5"
            d="M0,-19 C2,-5 5,-2 16,0 C5,2 2,5 0,19 C-2,5 -5,2 -16,0 C-5,-2 -2,-5 0,-19Z"
          />
          <g id="hf-sprig">
            <path
              d="M0,0 C1,-26 10,-52 34,-74"
              fill="none"
              stroke="url(#hf-g1)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <g fill="#d9b662" stroke="#a97f2c" strokeWidth=".5">
              <path d="M2,-16 C12,-20 18,-14 20,-6 C12,-6 6,-9 2,-16Z" />
              <path d="M6,-34 C-4,-38 -8,-30 -8,-22 C0,-23 4,-27 6,-34Z" />
              <path d="M14,-50 C24,-52 30,-46 31,-38 C23,-39 17,-43 14,-50Z" />
              <path d="M24,-64 C16,-70 10,-64 9,-56 C17,-56 21,-59 24,-64Z" />
            </g>
            <g fill="#fffaf2" stroke="#c59a3f" strokeWidth=".9">
              <circle cx="36" cy="-77" r="4.6" />
              <circle cx="27" cy="-82" r="3.4" />
              <circle cx="41" cy="-68" r="3.2" />
              <circle cx="-9" cy="-40" r="3.2" />
              <circle cx="22" cy="-22" r="3" />
            </g>
          </g>
        </defs>

        <use href="#hf-shape" fill="url(#hf-g2)" />
        <g clipPath="url(#hf-clip)" filter="url(#hf-soft)" opacity=".5">
          <circle cx="110" cy="210" r="70" fill="#f6cfc6" />
          <circle cx="310" cy="440" r="85" fill="#f6d2c8" />
          <circle cx="150" cy="600" r="60" fill="#f8dccb" />
        </g>
        <use
          href="#hf-shape"
          fill="none"
          stroke="url(#hf-g1)"
          strokeWidth="6"
          vectorEffect="non-scaling-stroke"
        />
        <use
          href="#hf-shape"
          fill="none"
          stroke="#fff6dc"
          strokeWidth="1.2"
          opacity=".9"
          vectorEffect="non-scaling-stroke"
        />
        <use
          href="#hf-shape"
          fill="none"
          stroke="url(#hf-g1)"
          strokeWidth="1.4"
          vectorEffect="non-scaling-stroke"
          transform="translate(200 370) scale(.925 .958) translate(-200 -370)"
        />
        <use
          href="#hf-shape"
          fill="none"
          stroke="#c59a3f"
          strokeWidth="2.2"
          strokeDasharray="0.1 9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          transform="translate(200 370) scale(.96 .978) translate(-200 -370)"
        />
        <use href="#hf-fin" transform="translate(200 28)" />
        <use href="#hf-fin" transform="translate(200 712) scale(1 -1)" />
        <use href="#hf-star" transform="translate(12 370)" />
        <use href="#hf-star" transform="translate(388 370)" />
        <use href="#hf-sprig" transform="translate(48 168) scale(1 -1)" />
        <use href="#hf-sprig" transform="translate(352 168) scale(-1 -1)" />
        <use href="#hf-sprig" transform="translate(48 572)" />
        <use href="#hf-sprig" transform="translate(352 572) scale(-1 1)" />
      </svg>

      <div className="relative">{children}</div>
    </div>
  );
}
