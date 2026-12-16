/**
 * Locked-preview overlay for an invitation in "review" status: a slim top
 * banner plus a repeating diagonal watermark across the whole page. Purely
 * decorative and non-interactive (pointer-events-none), so it never blocks
 * scrolling or taps — it just makes the invite unusable as a real invite until
 * it's published.
 */
export function PreviewWatermark() {
  return (
    <>
      {/* Slim banner at the very top */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex justify-center">
        <div className="mt-2 rounded-full bg-black/70 px-4 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-white shadow-lg backdrop-blur-sm">
          🔒 Preview — not yet published
        </div>
      </div>

      {/* Repeating diagonal watermark */}
      <div
        className="pointer-events-none fixed inset-0 z-[80] select-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-[-25%] grid rotate-[-24deg] grid-cols-3 gap-x-20 gap-y-28 opacity-[0.05]">
          {Array.from({ length: 72 }).map((_, i) => (
            <span
              key={i}
              className="whitespace-nowrap text-lg font-semibold uppercase tracking-[0.25em] text-black"
            >
              Preview • Gathbandhan
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
