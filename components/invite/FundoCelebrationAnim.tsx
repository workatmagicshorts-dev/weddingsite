import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type FundoCelebrationAnimProps = {
  title: string;
  script: string;
  cream: string;
  maroon: string;
  gold: string;
};

export const FUNDO_CELEBRATION_DURATION = 110;

const CONFETTI = Array.from({ length: 48 }, (_, i) => {
  // Deterministic pseudo-random so the sequence is scrubbable / reproducible.
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    x: r(1),
    delay: Math.floor(r(2) * 24),
    drift: (r(3) - 0.5) * 120,
    rot: r(4) * 720 - 360,
    size: 6 + r(5) * 8,
    kind: Math.floor(r(6) * 3),
  };
});

/**
 * Remotion composition: a celebratory confetti burst for the Fundo "You passed!"
 * reveal. Deterministic in frame, so it can be scrubbed by pointer in the Player.
 */
export const FundoCelebrationAnim: React.FC<FundoCelebrationAnimProps> = ({
  title,
  script,
  cream,
  maroon,
  gold,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const serif = "var(--font-playfair), Georgia, serif";
  const scriptFont = "var(--font-sacramento), cursive";

  const titleScale = spring({ frame, fps, config: { damping: 11, mass: 0.7 } });
  const titleO = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const scriptO = interpolate(frame, [22, 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const colors = [cream, gold, "#e8c98a"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: maroon,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {CONFETTI.map((c, i) => {
        const f = frame - c.delay;
        if (f < 0) return null;
        const prog = interpolate(f, [0, 90], [0, 1], { extrapolateRight: "clamp" });
        const y = -40 + prog * (height + 80);
        const x = c.x * width + Math.sin(prog * Math.PI * 2) * c.drift;
        const op = interpolate(f, [0, 8, 80, 90], [0, 1, 1, 0], {
          extrapolateRight: "clamp",
        });
        const col = colors[i % colors.length];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: c.size,
              height: c.kind === 1 ? c.size * 0.5 : c.size,
              backgroundColor: col,
              borderRadius: c.kind === 2 ? "50%" : 2,
              opacity: op,
              transform: `rotate(${c.rot * prog}deg)`,
            }}
          />
        );
      })}

      <div style={{ textAlign: "center", position: "relative" }}>
        <div
          style={{
            fontFamily: serif,
            fontSize: 96,
            color: cream,
            opacity: titleO,
            transform: `scale(${0.7 + Math.min(1, titleScale) * 0.3})`,
            lineHeight: 1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: scriptFont,
            fontSize: 64,
            color: cream,
            opacity: scriptO,
            marginTop: 8,
          }}
        >
          {script}
        </div>
      </div>
    </AbsoluteFill>
  );
};
