import { DEFAULT_TEMPLATE, defaultInvitationData } from "@/lib/invitation";
import { TemplateRenderer } from "@/components/invite/TemplateRenderer";

export const metadata = {
  title: "Navroop & Anmol — Wedding Invitation | Gathbandhan",
};

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{
    template?: string;
    herobg?: string;
    bodybg?: string;
    footerbg?: string;
    introvideo?: string;
    music?: string;
  }>;
}) {
  const { template, herobg, bodybg, footerbg, introvideo, music } =
    await searchParams;
  const data = defaultInvitationData();
  data.template = template || DEFAULT_TEMPLATE;
  if (music) data.backgroundMusic = music;

  // ----- Real couple & function details (bride's side) -----
  data.groom = {
    name: "Anmol Natt",
    parents: "Son of Mr. Jaspal Singh & Mrs. Gurvinder Kaur",
    education: "",
    profession: "",
  };
  data.bride = {
    name: "Navroop Kaur",
    parents: "Daughter of Mr. Rajdeep Singh & Mrs. Rajbir Kaur",
    education: "",
    profession: "",
  };
  // Countdown / scratch-reveal key on the wedding ceremony.
  data.eventDate = "2027-02-14T10:00";
  // Functions in date order: Jago → Bhog → Wedding.
  data.mainEvents = [
    {
      day: "Saturday",
      date: "Jan 13, 2027",
      time: "7:00 PM",
      title: "Jago Night",
      note: "",
      venue: "At our residence",
    },
    {
      day: "Monday",
      date: "Jan 25, 2027",
      time: "11:00 AM",
      title: "Bhog of Shree Akhand Path Sahib",
      note: "",
      venue: "At our residence",
    },
    {
      day: "Sunday",
      date: "Feb 14, 2027",
      time: "10:00 AM",
      title: "Wedding Ceremony",
      note: "",
      venue: "Vista Resort",
    },
  ];
  // The ceremony venue (shown in the Venue section).
  data.venue = {
    name: "Vista Resort",
    address:
      "104, National Highway 70, Basant Hills, Chohak Kallan, Basant Hills",
    mapsUrl: "https://maps.google.com/?q=Vista+Resort+Basant+Hills",
  };
  // Clear the demo's placeholder pre-events (Mehendi/Haldi) — not provided.
  data.preEvents = [];

  if (herobg || bodybg || footerbg) {
    data.backgrounds = { hero: herobg, body: bodybg, footer: footerbg };
  }
  if (introvideo) data.introVideo = introvideo;
  // Sample photos so the slideshow is visible in the demo.
  data.slideshow = [
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1280&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=1280&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=1280&auto=format&fit=crop",
  ];
  // Mandap artwork on the Wedding Ceremony slide; the other functions stay photo-free.
  if (data.mainEvents[2]) data.mainEvents[2].image = "/functions/mandap.jpg";
  return <TemplateRenderer data={data} interactive={false} />;
}
