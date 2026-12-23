/**
 * Soft-blue blossom frame for the Sky Blossom hero — the sky-palette sister of
 * HeritageFrame. A frosted cartouche with a slim blue double border, a dotted
 * inner ring and little five-petal blossoms at the corners, sides and top/
 * bottom. Outline + fill stretch to fill the parent (preserveAspectRatio
 * "none") while non-scaling strokes keep the border a constant weight.
 */
export function SkyBlossomFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 400 620"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sb-b1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#cfe0f0" />
            <stop offset=".35" stopColor="#7fa0c4" />
            <stop offset=".6" stopColor="#a9c4df" />
            <stop offset="1" stopColor="#5b7ea3" />
          </linearGradient>
          <radialGradient id="sb-b2" cx=".5" cy=".4" r=".72">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".93" />
            <stop offset=".7" stopColor="#f1f7fd" stopOpacity=".88" />
            <stop offset="1" stopColor="#e4eefa" stopOpacity=".82" />
          </radialGradient>

          {/* cartouche silhouette */}
          <path
            id="sb-shape"
            d="M200,20 C214,44 236,50 256,48 C290,45 316,60 320,96 C322,114 330,124 340,132 C368,156 390,250 390,310 C390,370 368,464 340,488 C330,496 322,506 320,524 C316,560 290,575 256,572 C236,570 214,576 200,600 C186,576 164,570 144,572 C110,575 84,560 80,524 C78,506 70,496 60,488 C32,464 10,370 10,310 C10,250 32,156 60,132 C70,124 78,114 80,96 C84,60 110,45 144,48 C164,50 186,44 200,20 Z"
          />

          {/* five-petal blossom */}
          <g id="sb-bloom">
            <g fill="#ffffff" stroke="#9bb4cf" strokeWidth=".7">
              <ellipse cx="0" cy="-8" rx="5" ry="7" />
              <ellipse cx="0" cy="-8" rx="5" ry="7" transform="rotate(72)" />
              <ellipse cx="0" cy="-8" rx="5" ry="7" transform="rotate(144)" />
              <ellipse cx="0" cy="-8" rx="5" ry="7" transform="rotate(216)" />
              <ellipse cx="0" cy="-8" rx="5" ry="7" transform="rotate(288)" />
            </g>
            <circle r="3.2" fill="#e9c766" />
          </g>

          {/* small blue bud */}
          <g id="sb-bud">
            <g fill="#bcd3ea" stroke="#7fa0c4" strokeWidth=".6">
              <ellipse cx="0" cy="-5" rx="3.2" ry="4.4" />
              <ellipse cx="0" cy="-5" rx="3.2" ry="4.4" transform="rotate(90)" />
              <ellipse cx="0" cy="-5" rx="3.2" ry="4.4" transform="rotate(180)" />
              <ellipse cx="0" cy="-5" rx="3.2" ry="4.4" transform="rotate(270)" />
            </g>
            <circle r="2" fill="#ffffff" />
          </g>

          {/* corner spray: a stem with leaves + blossoms */}
          <g id="sb-spray">
            <path
              d="M0,0 C4,-20 14,-40 36,-60"
              fill="none"
              stroke="#8fb0c9"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <g fill="#aecbb4" stroke="#84a58c" strokeWidth=".4">
              <path d="M4,-14 C14,-18 19,-12 20,-4 C12,-5 7,-9 4,-14Z" />
              <path d="M10,-32 C0,-36 -5,-29 -4,-21 C4,-22 8,-26 10,-32Z" />
              <path d="M20,-46 C30,-49 34,-42 34,-34 C26,-35 22,-40 20,-46Z" />
            </g>
            <use href="#sb-bloom" transform="translate(38,-62) scale(.82)" />
            <use href="#sb-bud" transform="translate(16,-20) scale(.9)" />
            <use href="#sb-bud" transform="translate(30,-48) scale(.8)" />
          </g>

          {/* top / bottom centre cluster */}
          <g id="sb-cluster">
            <use href="#sb-bloom" transform="translate(0,0)" />
            <use href="#sb-bloom" transform="translate(-20,6) scale(.8)" />
            <use href="#sb-bloom" transform="translate(20,6) scale(.8)" />
            <use href="#sb-bud" transform="translate(-10,-8)" />
            <use href="#sb-bud" transform="translate(12,-7)" />
          </g>
        </defs>

        {/* fill */}
        <use href="#sb-shape" fill="url(#sb-b2)" />
        {/* borders */}
        <use
          href="#sb-shape"
          fill="none"
          stroke="url(#sb-b1)"
          strokeWidth="4.5"
          vectorEffect="non-scaling-stroke"
        />
        <use
          href="#sb-shape"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1"
          opacity=".85"
          vectorEffect="non-scaling-stroke"
        />
        <use
          href="#sb-shape"
          fill="none"
          stroke="#7fa0c4"
          strokeWidth="1.6"
          strokeDasharray="0.1 8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          transform="translate(200 310) scale(.94 .965) translate(-200 -310)"
        />

        {/* ornaments */}
        <use href="#sb-cluster" transform="translate(200 20)" />
        <use href="#sb-cluster" transform="translate(200 600) scale(1 -1)" />
        <use href="#sb-bloom" transform="translate(10 310) scale(.9)" />
        <use href="#sb-bloom" transform="translate(390 310) scale(.9)" />
        <use href="#sb-spray" transform="translate(30 150) scale(0.6 -0.6)" />
        <use href="#sb-spray" transform="translate(370 150) scale(-0.6 -0.6)" />
        <use href="#sb-spray" transform="translate(30 470) scale(0.6 0.6)" />
        <use href="#sb-spray" transform="translate(370 470) scale(-0.6 0.6)" />
      </svg>

      <div className="relative">{children}</div>
    </div>
  );
}
