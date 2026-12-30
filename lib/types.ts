export type AccessStatus = "pending" | "approved" | "rejected";
export type UserRole = "customer" | "admin";
export type InvitationStatus = "draft" | "review" | "published";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  access_status: AccessStatus;
  request_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface TimelineEvent {
  day: string;
  date: string;
  time: string;
  title: string;
  note: string;
  /** Optional small line shown above the event name (e.g. "The ritual of"). */
  preTitle?: string;
  /** Optional venue/location name for this function. */
  venue?: string;
  /** Optional Google Maps link. When set, the venue name on the invite
   *  becomes a clickable link to this location. */
  venueMapUrl?: string;
  /** Optional photo for this function/event card. */
  image?: string;
  /** Optional background color for the function card (hex). Blank = template default. */
  cardColor?: string;
}

export interface PreEvent {
  date: string;
  time: string;
  title: string;
  location: string;
}

/** One step of the Fundo Template's playful "guest-list test" quiz. */
export interface QuizQuestion {
  /** The question shown to the guest. */
  question: string;
  /** Answer choices (2–4). */
  options: string[];
  /** Index (into options) of the "right" answer that lets the guest advance. */
  correct: number;
  /** Optional witty rejection line shown when a wrong option is picked. One per
   *  option (aligned by index); blank entries fall back to a generic line. */
  rejects?: string[];
}

/** Fundo Template only: the editable intro gate + quiz + pass screen copy. */
export interface FundoQuiz {
  /** Big serif line on the opening gate, e.g. "Want to come to our wedding?". */
  introLine?: string;
  /** Questions the guest must pass before the invite is revealed. */
  questions?: QuizQuestion[];
  /** Pass-screen serif title, e.g. "You passed!". */
  passTitle?: string;
  /** Pass-screen script line, e.g. "You're officially invited.". */
  passScript?: string;
  /** Pass-screen body message. */
  passMessage?: string;
}

/** The full editable content of an invitation, stored as JSONB. */
export interface InvitationData {
  template: string;
  language: "en" | "ar";
  heading: string;
  groom: {
    name: string;
    parents: string;
    education: string;
    profession: string;
  };
  bride: {
    name: string;
    parents: string;
    education: string;
    profession: string;
  };
  welcomeMessage: string;
  eventDate: string; // ISO datetime — used for reveal + countdown + privacy window
  heroImage: string;
  slideshow: string[];
  backgroundMusic: string;
  /** Optional opening reveal video (mp4) that plays before the invitation. */
  introVideo?: string;
  /** Punjabi Traditional only: open with the intro video instead of the
   *  curtain reveal. Needs introVideo set; falls back to the curtain otherwise. */
  openWithVideo?: boolean;
  mainEvents: TimelineEvent[];
  venue: { name: string; address: string; mapsUrl: string };
  dressCode: { women: string; men: string };
  preEvents: PreEvent[];
  transportation: string;
  accommodation: string;
  gifts: string;
  /** Footer: closing line (falls back to a default), an optional custom note,
   *  and whether to hide the "Gathbandhan" platform branding. */
  closingMessage?: string;
  footerNote?: string;
  hideBranding?: boolean;
  /** Footer credit line ("Created by …") and the Instagram link it points to. */
  creditText?: string;
  creditInstagram?: string;
  /** Footer heading block (fall back to defaults): a small eyebrow label, the
   *  big heading, and an optional second line under the closing message. */
  footerEyebrow?: string;
  footerHeading?: string;
  footerSecondary?: string;
  /** Hide the auto-formatted "DD • MM • YYYY" date line in the footer. */
  footerHideDate?: boolean;
  /** Hide the bride & groom names in the closing/footer section. */
  footerHideNames?: boolean;
  /** Force a plain closing background — drop the footer backdrop image
   *  (uploaded or the default night-palace scene). */
  footerPlain?: boolean;
  /** Custom RSVP section heading + intro message (fall back to defaults). */
  rsvpHeading?: string;
  rsvpIntro?: string;
  /** When true, hide the yes/no RSVP form but keep the RSVP heading + intro
   *  (e.g. to show host contact details instead). */
  hideRsvpForm?: boolean;
  /** Punjabi Traditional only: when true, the bride's name/details lead the
   *  couple displays instead of the groom's. Default (false) = groom first. */
  brideFirst?: boolean;
  /** Punjabi Traditional only: optional full-width image shown just before the
   *  RSVP + footer sections (no text, like a function photo). Hidden when blank. */
  showcaseImage?: string;
  /** Punjabi Traditional only: optional full-width image shown just before the
   *  couple / parent hero section (no text). Hidden when blank. */
  preCoupleImage?: string;
  /** Punjabi Traditional only: optional text/caption shown below preCoupleImage. */
  preCoupleImageText?: string;
  /** Text on the opening cover ("Tap to Open"). */
  coverText?: string;
  /** Optional second line shown on the opening cover, below coverText. Hidden when blank. */
  coverSubtext?: string;
  /** Optional background image for the opening cover (upload or URL). */
  coverImage?: string;
  /** Optional couple logo/monogram shown inside the cover cartouche, above the
   *  "Wedding Invitation" text. Hidden when blank. */
  coverLogo?: string;
  /** Width of coverLogo in px (default 96). */
  coverLogoSize?: number;
  /** Fundo Template only: short italic tagline under the couple names on the
   *  hero (e.g. "Two people. A little plot twist. And one very big celebration."). */
  fundoTagline?: string;
  /** Fundo Template only: optional monogram image shown atop the hero + footer. */
  fundoMonogram?: string;
  /** Fundo Template only: the editable intro gate + guest-list quiz. */
  fundoQuiz?: FundoQuiz;
  /** Which sacred symbol to show at the top of the hero: the Sikh Ik Onkar (ੴ,
   *  default), a Ganesh symbol, or "none" to hide the symbol entirely. */
  heroSymbol?: "onkar" | "ganesh" | "none";
  /** Ganesh option: uploaded Ganesha icon image. When blank, falls back to ॐ. */
  ganeshImage?: string;
  /** Size (in rem) of the Ganesha icon image on the hero. Default 5. */
  ganeshSize?: number;
  /** Front-page vertical spacing multiplier between the stacked blocks
   *  (1 = default; <1 tighter, >1 more airy). */
  heroSpacing?: number;
  /** Gurbani / shabad couplet shown under the Ik Onkar on the Punjabi Virasat hero.
   *  No default — hidden when blank. */
  shabad?: string;
  /** Grandparents' names, shown under the blessing label. Hidden when blank. */
  grandparents?: string;
  /** Front-page framing wording (editable; fall back to generic English defaults). */
  blessingLabel?: string;
  inviteLine?: string;
  celebrationTitle?: string;
  withLabel?: string;
  /** Optional per-area background images (uploaded by the user). */
  backgrounds?: {
    hero?: string;
    body?: string;
    footer?: string;
  };
  /** Page/theme background colour (overrides the template's default cream).
   *  Ignored when a body background image is set. */
  themeBg?: string;
  /** Per-field text styling (size/bold/font/color), keyed by field id such as
   *  "groom.name", "bride.name", "heading", "welcomeMessage". */
  fieldStyles?: Record<
    string,
    { size?: number; bold?: boolean; font?: string; color?: string }
  >;
  sections: {
    scratch: boolean;
    countdown: boolean;
    venue: boolean;
    dressCode: boolean;
    preEvents: boolean;
    transportation: boolean;
    accommodation: boolean;
    gifts: boolean;
    rsvp: boolean;
  };
}

export interface Invitation {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  status: InvitationStatus;
  data: InvitationData;
  /** Email of the customer who gets read-only access to this invite's RSVPs. */
  customer_email: string | null;
  /** Set when the invite has been paid for. Publishing is blocked until this is set. */
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Rsvp {
  id: string;
  invitation_id: string;
  guest_name: string;
  attending: boolean;
  message: string | null;
  created_at: string;
}
