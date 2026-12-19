"use client";

import { useState } from "react";
import { Confetti } from "./Confetti";

/**
 * Tap-to-open envelope reveal. A closed ivory envelope with a gold wax seal;
 * tapping flips the top flap open (3D) and pops the "letter" up to reveal the
 * save-the-date (day / date / time), with a one-shot confetti shower.
 * A scratch-card alternative for the Udaipur Royal template's envelope theme.
 */
export function EnvelopeReveal({
  dateLabel,
  dayLabel,
  timeLabel,
  monogram = "♥",
  names,
}: {
  dateLabel: string;
  dayLabel: string;
  timeLabel: string;
  monogram?: string;
  names?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <div className="udaipur-env-wrap">
        <div
          role="button"
          tabIndex={0}
          aria-label="Open the save the date"
          onClick={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setOpen(true);
          }}
          className={`udaipur-env ${open ? "open" : ""}`}
        >
          <span className="udaipur-env-shadow" />
          <span className="udaipur-env-back" />

          {/* the letter */}
          <span className="udaipur-env-card">
            <span className="udaipur-env-card-inner">
              <span className="text-[0.95rem] text-[#c89b3c]">❧</span>
              {names && (
                <span className="font-script text-xl leading-tight text-[#6d1028]">
                  {names}
                </span>
              )}
              <span className="mt-0.5 text-[0.55rem] uppercase tracking-[0.25em] text-[#a67c3d]">
                Save the date
              </span>
              {dayLabel && (
                <span className="font-display text-sm italic text-[#5a4a38]">
                  {dayLabel}
                </span>
              )}
              <span className="font-display text-xl font-semibold leading-tight text-[#0f5148]">
                {dateLabel}
              </span>
              {timeLabel && (
                <span className="text-[0.65rem] tracking-[0.25em] text-[#a67c3d]">
                  {timeLabel}
                </span>
              )}
            </span>
          </span>

          {/* front pocket */}
          <span className="udaipur-env-pocket" />

          {/* opening flap — folds up and back on open */}
          <span className="udaipur-env-lid">
            <span className="udaipur-env-seal">{monogram}</span>
          </span>
        </div>
      </div>
      <p className="mt-7 text-[0.7rem] uppercase tracking-[0.3em] text-[#a67c3d]">
        {open ? "✦ Save the date ✦" : "Tap to break the seal"}
      </p>
      {open && <Confetti />}
    </div>
  );
}
