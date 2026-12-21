import type { InvitationData } from "./types";

export const TEMPLATES = [
  {
    id: "udaipur-royal",
    name: "Udaipur Royal",
    tagline: "Cinematic dusk palace — lanterns, gold & teal",
    description:
      "Ivory envelope + gold wax-seal cover opening onto a dusk sky with floating lanterns and fireworks, an invite + countdown, arch-topped celebration cards on deep teal, a 'send a wish' lantern release, RSVP and a royal closing.",
  },
  {
    id: "sky-blossom",
    name: "Sky Blossom",
    tagline: "Dreamy watercolor sky & blue florals",
    description:
      "Floral-arch hero over a painted sky, a tiling floral-border background behind all content, a photo slideshow (blur-fill carousel), and every interactive feature.",
  },
  {
    id: "blush-rosa",
    name: "Blush Rosa",
    tagline: "Vintage rose border on deep plum",
    description:
      "Soft blush hero, then every section framed by an ornate pink-rose & gold border on a deep plum background — elegant cream linen content inside.",
  },
  {
    id: "royal-rajwada",
    name: "Royal Rajwada",
    tagline: "Traditional Rajasthani palace wedding",
    description:
      "Palace-sky hero with falling rose petals, a Ganesha blessing on saffron handmade-paper, gold filigree event frames, and an English/Hindi (Devanagari) toggle.",
  },
  {
    id: "punjabi-shaan",
    name: "Punjabi Shaan",
    tagline: "Vibrant, high-energy Punjabi celebration",
    description:
      "Marigold & fuchsia, floating petals, confetti, dhol-beat animations, a different background on every section, and a Punjabi (Gurmukhi) language toggle.",
  },
  {
    id: "punjabi-virasat",
    name: "Punjabi Virasat",
    tagline: "Regal Punjabi heritage — cream, sage & gold",
    description:
      "Tap-to-open medallion, cinematic curtain reveal, couple-photo carousel, scratch-to-reveal with confetti, full-screen function slides, and every interactive feature.",
  },
  {
    id: "punjabi-traditional",
    name: "Punjabi Traditional",
    tagline: "Regal Punjabi heritage — cream, sage & gold",
    description:
      "Tap-to-open medallion, cinematic curtain reveal, couple-photo carousel, scratch-to-reveal with confetti, full-screen function slides, and every interactive feature.",
  },
  {
    id: "royal-grace",
    name: "Royal Grace",
    tagline: "Cinematic emerald & gold experience",
    description:
      "Door-reveal intro, scratch-to-reveal, animated countdown, timeline, maps, RSVP inbox and more.",
  },
] as const;

export const DEFAULT_TEMPLATE = "punjabi-virasat";

/** Starter content used for new invitations and the public demo. */
export function defaultInvitationData(): InvitationData {
  return {
    template: DEFAULT_TEMPLATE,
    language: "en",
    heading: "We're getting married",
    groom: {
      name: "Zayn",
      parents: "Son of Mr. & Mrs. Malik",
      education: "B.E., M.S.",
      profession: "Data Scientist",
    },
    bride: {
      name: "Nora",
      parents: "Daughter of Mr. & Mrs. Nasser",
      education: "MBBS, M.D",
      profession: "Pediatrician",
    },
    welcomeMessage:
      "We are honored to welcome you to our wedding ceremony as we begin our journey together in faith and love. Thank you for being part of this blessed occasion ❤",
    eventDate: "2027-01-31T10:30",
    heroImage: "",
    slideshow: [],
    backgroundMusic: "",
    mainEvents: [
      {
        day: "Sunday",
        date: "Jan 31, 2027",
        time: "10:00 AM",
        title: "Guest Arrival",
        note: "We welcome you.. ❤",
      },
      {
        day: "Sunday",
        date: "Jan 31, 2027",
        time: "10:30 AM",
        title: "Wedding Ceremony",
        note: "Your presence means a lot!",
      },
      {
        day: "Tuesday",
        date: "Feb 2, 2027",
        time: "7:30 PM",
        title: "Reception",
        note: "",
      },
    ],
    venue: {
      name: "Grand Palace Hall",
      address: "City centre, London",
      mapsUrl: "https://maps.google.com/?q=Grand+Palace+Hall+London",
    },
    dressCode: {
      women: "Elegant formal attire in pastel or jewel tones",
      men: "Suit or traditional formal wear",
    },
    preEvents: [
      {
        date: "Thursday, Jan 28, 2027",
        time: "8:30 PM",
        title: "Mehendi",
        location: "At Bride's House",
      },
      {
        date: "Friday, Jan 29, 2027",
        time: "8:00 PM",
        title: "Haldi",
        location: "At Groom's House",
      },
    ],
    transportation:
      "Shuttle service will be available from the city center to the venue. Pickup point: Central Station at 3:30 PM.",
    accommodation:
      "Special rates at The Grand Palace Hotel (5 min from venue). Use code WEDDING2027 when booking.",
    gifts:
      "Your love, blessings, and presence are the greatest gifts we could ever ask for.",
    introVideo: "",
    backgrounds: { hero: "", body: "", footer: "" },
    fieldStyles: {},
    sections: {
      scratch: true,
      countdown: true,
      venue: true,
      dressCode: true,
      preEvents: true,
      transportation: true,
      accommodation: true,
      gifts: true,
      rsvp: true,
    },
  };
}

/** Normalise a user-typed slug into a URL-safe path segment (no suffix). */
export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** A URL-safe random-ish slug derived from a title. */
export function slugify(title: string, suffix: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "invite"}-${suffix}`;
}

/**
 * Public invites stay live until 30 days after the event, then auto-privatise.
 * Mirrors Gathbandhan's "turns private automatically" behaviour.
 */
export function isPubliclyVisible(eventDate: string): boolean {
  const event = new Date(eventDate);
  if (isNaN(event.getTime())) return true;
  const expiry = new Date(event);
  expiry.setDate(expiry.getDate() + 30);
  return new Date() <= expiry;
}
