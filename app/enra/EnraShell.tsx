import Image from "next/image";
import Link from "next/link";
import wordmark from "@/public/enra/brand/wordmark-afterglow.svg";

// Header and footer for Enra's text pages: privacy, terms and support.
// Children go between them and should render <main id="main">.
export function EnraShell({ children }: { children: React.ReactNode }) {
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

      {children}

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
            <Link href="/enra/support">Support</Link>
            <Link href="/enra/privacy">Privacy Policy</Link>
            <Link href="/enra/terms">Terms of Service</Link>
            <Link href="/">DevMizu</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
