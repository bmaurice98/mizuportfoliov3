import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import journey from "@/public/enra/screens/journey.png";
import discover from "@/public/enra/screens/discover.png";
import logScreen from "@/public/enra/screens/log.png";
import journal from "@/public/enra/screens/journal.png";
import memory from "@/public/enra/screens/memory.png";
import venue from "@/public/enra/screens/venue.png";
import wordmark from "@/public/enra/brand/wordmark-afterglow.svg";
import symbol from "@/public/enra/brand/symbol-afterglow.svg";
import appIcon from "@/public/enra/brand/icon-afterglow.svg";
import { CONTACT_EMAIL } from "./legal";
import { Reveal } from "./Reveal";

// Placeholder home for Enra until it has its own domain. Screens are exports
// of the approved H01–H08 frames in the Enra Figma file (section 219:11598).
// Logo files are the redrawn Brand System v1.3 masters (Afterglow); the hero
// uses the Spotlight treatment, as the brand guidelines ask for the website.

const EARLY_ACCESS_HREF = `mailto:${CONTACT_EMAIL}?subject=Enra%20early%20access`;

function Phone({
  src,
  alt,
  priority,
  className = "",
}: {
  src: StaticImageData;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`enra-phone ${className}`}>
      <Image
        src={src}
        alt={alt}
        priority={priority}
        sizes="(min-width: 1024px) 300px, 60vw"
        placeholder="empty"
      />
    </div>
  );
}

const pillars = [
  {
    name: "Track",
    body: "Log a show in seconds: artist, venue and date. Add photos, a rating and notes whenever you like.",
    icon: (
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    ),
  },
  {
    name: "Discover",
    body: "Browse venues and upcoming shows on a live map of your city, and save the nights you don't want to miss.",
    icon: (
      <>
        <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z" />
        <circle cx="12" cy="11" r="2.2" />
      </>
    ),
  },
  {
    name: "Connect",
    body: "Add friends in person with a QR code or a share link. Mutual friends only, and no public profiles.",
    icon: (
      <>
        <circle cx="9" cy="9" r="3" />
        <circle cx="16.5" cy="10.5" r="2.5" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0M14 19a4 4 0 0 1 7-2.6" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "Collect",
    body: "Every show becomes part of a personal archive, with lifetime stats and private milestones along the way.",
    icon: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 9h8M8 13h8M8 17h5" strokeLinecap="round" />
      </>
    ),
  },
];

const features = [
  {
    eyebrow: "My Journey",
    title: "Your concert history, on a map.",
    body: "Every venue you've been to becomes a pin. Open Enra and see where live music has taken you, with lifetime counts of concerts, artists and venues right under your thumb.",
    points: ["One pin per venue, never per person", "Concerts, artists and venues at a glance"],
    screen: journey,
    alt: "Enra My Journey screen: a map of Los Angeles with violet venue pins and a sheet showing 41 concerts, 21 artists and 19 venues.",
  },
  {
    eyebrow: "Log",
    title: "Log a show before the encore ends.",
    body: "Artist, venue and date are all it takes. Photos, a rating, notes and the event name can wait until you're home. It works anywhere, even when there's no listing for the show.",
    points: ["Manual logging works in any city", "Private by default, every time"],
    screen: logScreen,
    alt: "Enra Log a concert sheet with artist, venue and date fields, an Add memories row and Private or Friends visibility.",
  },
  {
    eyebrow: "Journal",
    title: "Remember every night.",
    body: "Your Journal keeps every show in order, grouped by month and filterable by year, artist and venue. Open one to relive it: the lineup, your photos, your rating and what you wrote.",
    points: ["Year, artist and venue filters", "Photos follow each concert's privacy"],
    screen: journal,
    secondary: memory,
    alt: "Enra Journal screen: 17 shows, 18 artists and 13 venues so far in 2026, a milestones card and shows listed by month.",
    secondaryAlt: "Enra concert memory for Velvet Meridian with Harbor Ghosts at The Lantern Room, with a rating, photos and notes.",
  },
  {
    eyebrow: "Discover",
    title: "Find your next show nearby.",
    body: "Switch to Discover to see venues with upcoming shows around you. Tap a pin for the venue's lineup and save a show in one tap. Where our listings are incomplete, Enra says so and links to the venue's own calendar.",
    points: ["Venue pins with upcoming show counts", "Save shows straight from the map"],
    screen: venue,
    alt: "Enra Discover screen with the venue sheet for The Lantern Room listing two upcoming shows.",
  },
];

// Where a concert history ends up without Enra (MVP_PRD.md, "Core problem").
const scattered = [
  { label: "Ticket apps", x: 16, y: 14 },
  { label: "Calendar", x: 80, y: 12 },
  { label: "Camera roll", x: 90, y: 50 },
  { label: "Notes app", x: 78, y: 88 },
  { label: "Venue sites", x: 20, y: 86 },
  { label: "Memory", x: 9, y: 50 },
];

const cities = [
  {
    name: "Los Angeles",
    detail: "Including hand-picked independent and DIY venues.",
  },
  {
    name: "New York & New Jersey",
    detail: "The five boroughs plus northern and central New Jersey.",
  },
  {
    name: "Chicago",
    detail: "Cook County and the surrounding collar counties.",
  },
];

export default function EnraPage() {
  return (
    <div className="enra-page">
      <a className="enra-skip" href="#main">
        Skip to content
      </a>

      <header className="enra-header">
        <div className="enra-container enra-header-inner">
          <a href="#top" className="enra-logo" aria-label="Enra, top of page">
            <Image src={wordmark} alt="" width={120} height={37} priority />
          </a>
          <nav aria-label="Primary" className="enra-nav">
            <a href="#features">Features</a>
            <a href="#privacy">Privacy</a>
            <a href="#cities">Cities</a>
          </nav>
          <a className="enra-btn enra-btn-primary enra-btn-sm" href={EARLY_ACCESS_HREF}>
            Get early access
          </a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="enra-hero">
          <div className="enra-spotlight" aria-hidden="true" />
          <div className="enra-map-grid" aria-hidden="true" />
          <div className="enra-container enra-hero-inner">
            <div className="enra-hero-copy enra-rise">
              <Image
                src={wordmark}
                alt="Enra"
                width={240}
                height={74}
                className="enra-hero-wordmark"
                priority
              />
              <p className="enra-tagline">Your life in live music</p>
              <h1 className="enra-display">
                Find your next show.
                <br />
                Remember every night.
              </h1>
              <p className="enra-lede">
                Enra is a map-first concert journal. Log the shows you go to,
                keep the memories that come with them, discover venues near
                you and make plans with friends.
              </p>
              <div className="enra-actions">
                <a className="enra-btn enra-btn-primary" href={EARLY_ACCESS_HREF}>
                  Request early access
                </a>
                <a className="enra-btn enra-btn-secondary" href="#features">
                  See how it works
                </a>
              </div>
              <p className="enra-status">
                <span className="enra-pulse enra-pulse-mint" aria-hidden="true" />
                In development for iOS and Android
              </p>
            </div>

            <div className="enra-hero-phones enra-rise enra-rise-late">
              <div className="enra-glow" aria-hidden="true" />
              <Phone
                src={discover}
                alt="Enra Discover screen: a map of Los Angeles with venue pins and the live music in the area."
                className="enra-phone-back"
              />
              <Phone
                src={journey}
                alt="Enra My Journey screen: violet pins for visited venues and lifetime concert stats."
                priority
                className="enra-phone-front"
              />
            </div>
          </div>
        </section>

        {/* Why Enra */}
        <section id="why" className="enra-section enra-why" aria-labelledby="why-title">
          <div className="enra-container enra-why-inner">
            <div className="enra-why-copy" data-reveal>
              <p className="enra-eyebrow">Why Enra</p>
              <h2 id="why-title" className="enra-h2">
                Every show has a story. Make sure you remember yours.
              </h2>
              <div className="enra-why-body">
                <p>
                  The concerts I&apos;ve been to are scattered everywhere:
                  tickets in one app, dates in a calendar, photos buried in my
                  camera roll, and the rest only in my head. Finding smaller
                  local shows meant checking a handful of venue sites that knew
                  nothing about where I&apos;d already been.
                </p>
                <p>
                  Skiers have Slopes, runners have Strava and climbers have
                  Kaya: apps that turn every outing into a map and a history
                  worth looking back on. Live music didn&apos;t have one, so
                  I&apos;m building it.
                </p>
                <p>
                  Enra keeps every show in one place. Logged in seconds, pinned
                  on your map, kept with your photos and notes, and private
                  until you choose to share it.
                </p>
              </div>
              <div className="enra-signature">
                <Image src={symbol} alt="" width={40} height={40} />
                <div>
                  <p className="enra-signature-name">Brandon Maurice</p>
                  <p className="enra-caption">Enra Founder</p>
                </div>
              </div>
            </div>

            <div className="enra-scatter" data-reveal aria-hidden="true">
              <svg className="enra-scatter-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
                {scattered.map((s) => (
                  <line key={s.label} x1={s.x} y1={s.y} x2="50" y2="50" />
                ))}
              </svg>
              {scattered.map((s) => (
                <span
                  key={s.label}
                  className="enra-scatter-chip"
                  style={{ left: `${s.x}%`, top: `${s.y}%` }}
                >
                  {s.label}
                </span>
              ))}
              <div className="enra-scatter-core">
                <Image src={appIcon} alt="" width={112} height={112} />
              </div>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="enra-section" aria-labelledby="pillars-title">
          <div className="enra-container">
            <div className="enra-section-head" data-reveal>
              <p className="enra-eyebrow">One app for every show</p>
              <h2 id="pillars-title" className="enra-h2">
                Track it, find it, share it, keep it.
              </h2>
            </div>
            <ul className="enra-pillars">
              {pillars.map((p, i) => (
                <li
                  key={p.name}
                  className="enra-card"
                  data-reveal
                  style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}
                >
                  <span className="enra-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      {p.icon}
                    </svg>
                  </span>
                  <h3 className="enra-h3">{p.name}</h3>
                  <p className="enra-body-muted">{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Feature walkthrough */}
        <section id="features" className="enra-section enra-features" aria-label="Features">
          <div className="enra-container">
            {features.map((f, i) => (
              <article
                key={f.eyebrow}
                className={`enra-feature ${i % 2 ? "enra-feature-flip" : ""}`}
                data-reveal
              >
                <div className="enra-feature-copy">
                  <p className="enra-eyebrow">{f.eyebrow}</p>
                  <h2 className="enra-h2">{f.title}</h2>
                  <p className="enra-body-muted enra-feature-body">{f.body}</p>
                  <ul className="enra-checks">
                    {f.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
                <div className={`enra-feature-media ${f.secondary ? "enra-feature-pair" : ""}`}>
                  <div className="enra-glow enra-glow-soft" aria-hidden="true" />
                  <Phone src={f.screen} alt={f.alt} />
                  {f.secondary && f.secondaryAlt && (
                    <Phone src={f.secondary} alt={f.secondaryAlt} className="enra-phone-offset" />
                  )}
                </div>
              </article>
            ))}
            <p className="enra-footnote">
              Screens are from the app in development, shown with sample data.
              The final app may look different.
            </p>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="enra-section" aria-labelledby="privacy-title">
          <div className="enra-container">
            <div className="enra-privacy" data-reveal>
              <div className="enra-privacy-copy">
                <p className="enra-eyebrow">Private by default</p>
                <h2 id="privacy-title" className="enra-h2">
                  Your nights out are yours.
                </h2>
                <p className="enra-body-muted">
                  Every concert you log starts as Private. Share a show with
                  friends only when you choose to. There are no followers, no
                  public profiles and no people search, so the only people who
                  see your shows are friends you&apos;ve added yourself.
                </p>
                <Link href="/enra/privacy" className="enra-text-link">
                  Read the privacy policy
                </Link>
              </div>
              <ul className="enra-privacy-list">
                <li>
                  <span className="enra-chip enra-chip-active">Private</span>
                  <span>Only you can see the concert and its memories.</span>
                </li>
                <li>
                  <span className="enra-chip">Friends</span>
                  <span>Visible to mutual friends you&apos;ve connected with.</span>
                </li>
                <li>
                  <span className="enra-chip enra-chip-mint">Milestones</span>
                  <span>First show, 25 shows, 10 venues and more, kept just for you.</span>
                </li>
                <li>
                  <span className="enra-chip">No ads</span>
                  <span>Your information is never sold or used for advertising.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Cities */}
        <section id="cities" className="enra-section" aria-labelledby="cities-title">
          <div className="enra-container">
            <div className="enra-section-head" data-reveal>
              <p className="enra-eyebrow">Launch cities</p>
              <h2 id="cities-title" className="enra-h2">
                Starting in three music cities.
              </h2>
              <p className="enra-body-muted enra-section-sub">
                Discover launches with venues and listings in these areas.
                Logging a show works anywhere in the world.
              </p>
            </div>
            <ul className="enra-cities">
              {cities.map((c, i) => (
                <li
                  key={c.name}
                  className="enra-card enra-city"
                  data-reveal
                  style={{ "--reveal-delay": `${i * 110}ms` } as React.CSSProperties}
                >
                  <span className="enra-pin" aria-hidden="true">
                    <span className="enra-pin-ring" />
                    <span className="enra-pin-ring enra-pin-ring-late" />
                  </span>
                  <h3 className="enra-h3">{c.name}</h3>
                  <p className="enra-body-muted">{c.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="enra-section enra-cta-section" aria-labelledby="cta-title">
          <div className="enra-container">
            <div className="enra-cta" data-reveal>
              <div className="enra-map-grid enra-map-grid-cta" aria-hidden="true" />
              <Image
                src={appIcon}
                alt=""
                width={88}
                height={88}
                className="enra-app-icon"
              />
              <h2 id="cta-title" className="enra-h2">
                Be there from the first show.
              </h2>
              <p className="enra-body-muted">
                Enra is in early testing. Tell us your city and the venues you
                love, and we&apos;ll let you know when there&apos;s a spot.
              </p>
              <a className="enra-btn enra-btn-primary" href={EARLY_ACCESS_HREF}>
                Request early access
              </a>
            </div>
          </div>
        </section>
      </main>

      <Reveal />

      <footer className="enra-footer">
        <div className="enra-container enra-footer-inner">
          <div>
            <Image src={wordmark} alt="Enra" width={104} height={32} />
            <p className="enra-caption">
              © {new Date().getFullYear()} DevMizu LLC. Enra is built by DevMizu
              LLC.
            </p>
          </div>
          <nav aria-label="Footer" className="enra-footer-links">
            <Link href="/enra/support">Support</Link>
            <Link href="/enra/privacy">Privacy Policy</Link>
            <Link href="/enra/terms">Terms of Service</Link>
            <a href={EARLY_ACCESS_HREF}>Contact</a>
            <Link href="/">DevMizu</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
