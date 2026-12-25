import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type FundoHeroAnimProps = {
  groom: string;
  bride: string;
  date: string;
  initials: string;
  navy: string;
  cream: string;
  maroon: string;
};

export const FUNDO_HERO_DURATION = 130;

/**
 * Remotion composition: the Fundo hero title sequence. A monogram pops in, a
 * gold rule draws across, the two names rise and the date fades up. Deterministic
 * (pure function of frame) so it can be scrubbed by pointer in the Player.
 */
export const FundoHeroAnim: React.FC<FundoHeroAnimProps> = ({
  groom,
  bride,
  date,
  initials,
  navy,
  cream,
  maroon,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const serif = "var(--font-playfair), Georgia, serif";

  const monoScale = spring({ frame, fps, config: { damping: 12, mass: 0.6 } });
  const monoOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: "clamp",
  });

  const lineW = interpolate(frame, [18, 46], [0, width * 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const groomY = interpolate(frame, [30, 56], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const groomO = interpolate(frame, [30, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ampScale = spring({
    frame: frame - 52,
    fps,
    config: { damping: 9, mass: 0.5 },
  });
  const brideY = interpolate(frame, [46, 72], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const brideO = interpolate(frame, [46, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dateO = interpolate(frame, [78, 104], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dateY = interpolate(frame, [78, 104], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: cream,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: serif,
        padding: 40,
      }}
    >
      <div
        style={{
          opacity: monoOpacity,
          transform: `scale(${0.6 + monoScale * 0.4})`,
          fontSize: 92,
          color: navy,
          letterSpacing: 2,
          lineHeight: 1,
        }}
      >
        {initials}
      </div>

      <div
        style={{
          height: 2,
          width: lineW,
          backgroundColor: maroon,
          margin: "28px 0",
          borderRadius: 2,
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontSize: 64,
          color: navy,
          textTransform: "uppercase",
          letterSpacing: 6,
          lineHeight: 1,
        }}
      >
        <span style={{ opacity: groomO, transform: `translateY(${groomY}px)` }}>
          {groom}
        </span>
        <span
          style={{
            color: maroon,
            transform: `scale(${Math.min(1, ampScale)})`,
            display: "inline-block",
          }}
        >
          &amp;
        </span>
        <span style={{ opacity: brideO, transform: `translateY(${brideY}px)` }}>
          {bride}
        </span>
      </div>

      <div
        style={{
          marginTop: 34,
          fontSize: 40,
          color: maroon,
          opacity: dateO,
          transform: `translateY(${dateY}px)`,
        }}
      >
        {date}
      </div>
    </AbsoluteFill>
  );
};
