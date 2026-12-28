"use client";

import type { InvitationData } from "@/lib/types";
import { RoyalGraceTemplate } from "./RoyalGraceTemplate";
import { RoyalHeritageTemplate } from "./RoyalHeritageTemplate";
import { PunjabiShaanTemplate } from "./PunjabiShaanTemplate";
import { RoyalRajwadaTemplate } from "./RoyalRajwadaTemplate";
import { BlushRosaTemplate } from "./BlushRosaTemplate";
import { SkyBlossomTemplate } from "./SkyBlossomTemplate";
import { UdaipurRoyalTemplate } from "./UdaipurRoyalTemplate";
import { FundoTemplate } from "./FundoTemplate";
import { ShivParvatiTemplate } from "./ShivParvatiTemplate";
import { InviteStage } from "./InviteStage";
import { PreviewContext } from "./PreviewContext";
import { PreviewWatermark } from "./PreviewWatermark";

export function TemplateRenderer({
  data,
  invitationId,
  interactive = false,
  stage = true,
  preview = false,
}: {
  data: InvitationData;
  invitationId?: string;
  interactive?: boolean;
  /** Full-screen slide-snap + scroll reveal. Off for the dashboard preview. */
  stage?: boolean;
  /** Locked "review" preview: draw a watermark + disable the RSVP form. */
  preview?: boolean;
}) {
  // In a locked preview, RSVP must never submit for real.
  const props = { data, invitationId, interactive: interactive && !preview };
  const template = (() => {
    switch (data.template) {
      case "royal-grace":
        return <RoyalGraceTemplate {...props} />;
      case "punjabi-shaan":
        return <PunjabiShaanTemplate {...props} />;
      case "royal-rajwada":
        return <RoyalRajwadaTemplate {...props} />;
      case "blush-rosa":
        return <BlushRosaTemplate {...props} />;
      case "sky-blossom":
        return <SkyBlossomTemplate {...props} />;
      case "udaipur-royal":
        return <UdaipurRoyalTemplate {...props} />;
      case "fundo":
        return <FundoTemplate {...props} />;
      case "shiv-parvati":
        return <ShivParvatiTemplate {...props} />;
      case "punjabi-virasat":
      // Punjabi Traditional shares the Punjabi Virasat design.
      case "punjabi-traditional":
      // Back-compat: the template was formerly "royal-heritage".
      case "royal-heritage":
      default:
        return <RoyalHeritageTemplate {...props} />;
    }
  })();

  // These templates flow (sections at a natural gap) instead of full-screen slides.
  const compact = [
    "sky-blossom",
    "udaipur-royal",
    "punjabi-virasat",
    "punjabi-traditional",
    "royal-heritage",
    "fundo",
    "shiv-parvati",
  ].includes(data.template);
  const staged = stage ? (
    <InviteStage compact={compact}>{template}</InviteStage>
  ) : (
    template
  );
  return (
    <PreviewContext.Provider value={preview}>
      {/* Phone-width column: on desktop the invite sits centered with the page
          background on either side (the doorsofjoy look); on mobile it's full
          width. Fixed overlays (cover/curtains) are constrained to match. */}
      <div className="flex min-h-screen w-full justify-center bg-cream-deep">
        <div className="invite-column relative w-full max-w-[30rem] shadow-2xl">
          {staged}
          {preview && <PreviewWatermark />}
        </div>
      </div>
    </PreviewContext.Provider>
  );
}
