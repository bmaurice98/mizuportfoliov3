import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import wordmark from "@/public/enra/brand/wordmark-afterglow.svg";

// Shared by Enra's privacy policy and terms: the facts both state, the page
// metadata and the layout. The app's sign-in screen and the store listings
// link to these pages, so keep their URLs stable.

// The day the pages go live. Update it whenever either text changes.
export const EFFECTIVE_DATE = "December 27, 2026";
export const MINIMUM_AGE = 13;
const CONTACT_EMAIL = "brandon.maurice@devmizu.tech";
const MAILING_ADDRESS = "Los Angeles, CA";

export function ContactEmail() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

export function ContactAddress() {
  return (
    <address>
      DevMizu LLC
      <br />
      {MAILING_ADDRESS}
      <br />
      <ContactEmail />
    </address>
  );
}

export function legalMetadata(
  title: string,
  description: string,
  url: string,
): Metadata {
  // Setting openGraph here replaces the layout's, image included.
  const images = "/enra/opengraph-image";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Enra",
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export function LegalPage({
  title,
  intro,
  summary,
  sections,
}: {
  title: string;
  intro: React.ReactNode;
  summary?: React.ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="enra-page">
      <a className="enra-skip" href="#main">
        Skip to content
      </a>

      <header className="enra-header">
        <div className="enra-container enra-header-inner">
          <Link href="/enra" className="enra-logo" aria-label="Enra home">
            <Image src={wordmark} alt="" width={120} height={37} priority />
          </Link>
        </div>
      </header>

      <main id="main" className="enra-container enra-legal">
        <div className="enra-legal-head">
          <h1 className="enra-h2">{title}</h1>
          <p className="enra-legal-date">Effective {EFFECTIVE_DATE}</p>
          {intro}
        </div>

        <nav className="enra-legal-toc" aria-label="On this page">
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="enra-legal-body">
          {summary}
          {sections.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              className="enra-legal-section"
              aria-labelledby={`${s.id}-title`}
            >
              <h2 id={`${s.id}-title`}>
                {i + 1}. {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </main>

      <footer className="enra-footer">
        <div className="enra-container enra-footer-inner">
          <div>
            <Image src={wordmark} alt="Enra" width={120} height={37} />
            <p className="enra-caption">
              © {new Date().getFullYear()} DevMizu LLC. Enra is built by DevMizu
              LLC.
            </p>
          </div>
          <nav aria-label="Footer" className="enra-footer-links">
            <Link href="/enra">Enra</Link>
            <Link href="/enra/privacy">Privacy Policy</Link>
            <Link href="/enra/terms">Terms of Service</Link>
            <Link href="/">DevMizu</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
