import Link from "next/link";

const OCCASIONS = [
  "Wedding",
  "Engagement",
  "Wedding & Reception",
  "Reception",
  "Birthday",
  "Opening Ceremony",
  "Anniversary",
  "Housewarming",
  "Party",
  "Baby Shower",
  "Custom",
];

const FEATURES = [
  ["Share to Unlimited Guests", "One link, infinite reach — no per-guest charges, ever."],
  ["Unlimited Edits Until the Event", "Refine every detail right up to your big day."],
  ["Scratch to Reveal Date", "Interactive scratch card reveals the date with a delightful surprise."],
  ["Live Countdown", "Animated countdown timer to your special day."],
  ["Guest Messaging & Inbox", "Receive messages, attendance confirmations & guest counts."],
  ["Background Music", "Romantic instrumentals with an elegant mute toggle."],
  ["Venue with Maps", "Embedded Google Maps for seamless directions."],
  ["Premium Animations", "3D door reveals, curtains, sparkles & more."],
  ["Custom Image Upload", "Add slideshow photos & hero background images."],
  ["Full Customization", "Toggle sections, dress codes, events & more."],
];

const STEPS = [
  ["Request Access", "Sign up and request access — an admin approves you in no time."],
  ["Fill Details", "Enter your event details in a simple guided form."],
  ["Share Instantly", "Publish and share your invitation link via WhatsApp, email or anywhere."],
];

const FAQ = [
  ["How does the digital invitation work?", "You fill a simple form, we turn it into a beautiful animated webpage you can share with a single link."],
  ["Do I need to pay?", "No. We've replaced payments with admin approval. Sign up, request access, and once approved you can create invitations for free."],
  ["Can I edit my invitation after creating it?", "Yes — edit every detail unlimited times right up to your event date."],
  ["Is there a limit on how many guests can view it?", "No limits. Share one link with as many guests as you like."],
  ["What happens after the event?", "Your invitation stays public until 30 days after the event, then turns private automatically."],
];

export default function Home() {
  return (
    <div className="bg-background">
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald to-emerald-light px-4 py-28 text-center text-gold-soft">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-soft/70">
          Premium Digital Invitations
        </p>
        <h1 className="mx-auto mt-4 max-w-4xl font-display text-5xl font-semibold leading-tight sm:text-7xl">
          Create All-Events Invitation Webpages{" "}
          <span className="gold-text">in Minutes</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gold-soft/80">
          Fill a simple form, get a stunning animated invitation webpage, and
          share it with your guests instantly.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href="/signup"
            className="rounded-full bg-gold px-8 py-3 font-medium text-emerald transition hover:brightness-105"
          >
            Create My Invitation
          </Link>
          <Link
            href="/invite/demo"
            className="rounded-full border border-gold/50 px-8 py-3 font-medium text-gold-soft transition hover:bg-emerald-light"
          >
            View Live Demo
          </Link>
        </div>
        <p className="mt-8 text-sm text-gold-soft/60">
          Trusted by hundreds of hosts & couples • No payment • Admin-approved access
        </p>
      </section>

      {/* Occasions */}
      <section className="px-4 py-20 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">
          Invitations for every occasion
        </p>
        <h2 className="mx-auto mt-3 max-w-3xl font-display text-4xl font-semibold text-emerald">
          Two premium templates, more coming soon
        </h2>
        <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-3">
          {OCCASIONS.map((o) => (
            <span
              key={o}
              className="rounded-full border border-gold-soft bg-white px-4 py-2 text-sm text-emerald"
            >
              {o}
            </span>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-white px-4 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">
            Simple Process
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold text-emerald">
            How It Works
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {STEPS.map(([title, body], i) => (
              <div
                key={title}
                className="rounded-2xl border border-gold-soft bg-background p-6 text-left"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-emerald font-display text-lg text-gold-soft">
                  {i + 1}
                </div>
                <h3 className="font-display text-xl font-semibold text-emerald">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-foreground/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">
            Everything You Need
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold text-emerald">
            Premium Features
          </h2>
          <div className="mt-12 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([title, body]) => (
              <div
                key={title}
                className="rounded-2xl border border-gold-soft bg-white p-6"
              >
                <h3 className="font-display text-lg font-semibold text-emerald">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm text-foreground/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Access (replaces pricing) */}
      <section id="access" className="bg-gradient-to-br from-emerald to-emerald-light px-4 py-20 text-center text-gold-soft">
        <p className="text-xs uppercase tracking-[0.3em] text-gold-soft/70">
          No payment required
        </p>
        <h2 className="mt-3 font-display text-4xl font-semibold">
          Get Access by Admin Approval
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-gold-soft/80">
          We&apos;ve removed the payment step. Simply sign up, request access, and
          once an admin approves your account you can create and publish
          invitations — completely free.
        </p>
        <div className="mx-auto mt-10 max-w-md rounded-2xl border border-gold/30 bg-emerald/40 p-8 text-left backdrop-blur">
          <h3 className="font-display text-2xl text-gold-soft">
            Punjabi Virasat &amp; Royal Grace
          </h3>
          <p className="text-sm text-gold-soft/70">
            Two cinematic luxury wedding experiences
          </p>
          <ul className="mt-4 space-y-2 text-sm text-gold-soft/90">
            {[
              "Scratch-to-reveal date",
              "Live countdown & Save the Date",
              "Program timeline & pre-wedding events",
              "Venue with Google Maps",
              "Guest messaging & RSVP inbox",
              "Background music & custom images",
              "Auto privacy 30 days after the event",
            ].map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-gold">✓</span> {f}
              </li>
            ))}
          </ul>
          <Link
            href="/signup"
            className="mt-6 block rounded-full bg-gold py-3 text-center font-medium text-emerald hover:brightness-105"
          >
            Request Access
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-display text-4xl font-semibold text-emerald">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-3">
            {FAQ.map(([q, a]) => (
              <details
                key={q}
                className="group rounded-xl border border-gold-soft bg-white p-5"
              >
                <summary className="cursor-pointer list-none font-medium text-emerald">
                  {q}
                </summary>
                <p className="mt-2 text-sm text-foreground/60">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold-soft bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-display text-2xl font-semibold text-emerald">
          Gathbandhan
        </Link>
        <nav className="hidden gap-6 text-sm text-foreground/70 md:flex">
          <a href="#features" className="hover:text-emerald">Features</a>
          <a href="#how" className="hover:text-emerald">How It Works</a>
          <a href="#access" className="hover:text-emerald">Access</a>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/login" className="font-medium text-emerald hover:underline">
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-emerald px-4 py-2 font-medium text-white hover:bg-emerald-light"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-gold-soft bg-white px-4 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center">
        <Link href="/" className="font-display text-2xl font-semibold text-emerald">
          Gathbandhan
        </Link>
        <nav className="flex flex-wrap justify-center gap-4 text-sm text-foreground/60">
          <Link href="/invite/demo" className="hover:text-emerald">Demo</Link>
          <Link href="/signup" className="hover:text-emerald">Get Started</Link>
          <Link href="/login" className="hover:text-emerald">Login</Link>
        </nav>
        <p className="text-xs text-foreground/40">
          © 2026 Gathbandhan. Crafted with love • Digital invitation service — no
          physical products shipped
        </p>
      </div>
    </footer>
  );
}
