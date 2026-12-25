import type { Metadata, Viewport } from "next";
import {
  Inter,
  Cormorant_Garamond,
  Pinyon_Script,
  Baloo_Paaji_2,
  Tiro_Devanagari_Hindi,
  Playfair_Display,
  Great_Vibes,
  Dancing_Script,
  Montserrat,
  Lora,
  Sacramento,
  Lato,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const pinyon = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
});

const baloo = Baloo_Paaji_2({
  variable: "--font-festive",
  subsets: ["latin", "gurmukhi"],
  weight: ["400", "500", "600", "700", "800"],
});

const tiro = Tiro_Devanagari_Hindi({
  variable: "--font-deva",
  subsets: ["devanagari", "latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const greatVibes = Great_Vibes({
  variable: "--font-greatvibes",
  subsets: ["latin"],
  weight: ["400"],
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sacramento = Sacramento({
  variable: "--font-sacramento",
  subsets: ["latin"],
  weight: ["400"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

export const metadata: Metadata = {
  title: "Create Invitation Webpage Online for All Events | Gathbandhan",
  description:
    "Fill a simple form, get a stunning animated invitation webpage, and share it with your guests instantly.",
};

// Tell browsers the site is light-only so Samsung Internet / Chrome auto dark-mode
// don't re-color the invites. Emits <meta name="color-scheme" content="light">.
export const viewport: Viewport = {
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} ${pinyon.variable} ${baloo.variable} ${tiro.variable} ${playfair.variable} ${greatVibes.variable} ${dancing.variable} ${montserrat.variable} ${lora.variable} ${sacramento.variable} ${lato.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
