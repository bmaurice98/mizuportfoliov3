import Link from "next/link";
import { EnraShell } from "../EnraShell";
import { CONTACT_EMAIL, ContactEmail, pageMetadata } from "../legal";

// Help for people using Enra. Menu names in <strong> match the labels in the
// app (apps/mobile in DevMizu-LLC/Enra); update them when the app changes.

export const metadata = pageMetadata(
  "Support — Enra",
  "Get help with Enra: signing in, logging shows, friends, privacy, and exporting or deleting your data.",
  "/enra/support",
);

const SUPPORT_HREF = `mailto:${CONTACT_EMAIL}?subject=Enra%20support`;

type Question = { id: string; q: string; a: React.ReactNode };

const topics: { id: string; title: string; questions: Question[] }[] = [
  {
    id: "signing-in",
    title: "Signing in",
    questions: [
      {
        id: "no-code",
        q: "My sign-in code hasn’t arrived",
        a: (
          <p>
            Check your spam folder and that the email address is spelled
            correctly, then tap <strong>Request a new code</strong>. Use the
            newest code you receive.
          </p>
        ),
      },
      {
        id: "forgot-password",
        q: "I forgot my password",
        a: (
          <p>
            On the sign-in screen, choose to get a code by email instead. Once
            you’re in, go to Profile, Settings,{" "}
            <strong>Account and data</strong>, then <strong>Password</strong>,
            and tap <strong>Forgot it or never set one? Email me a code</strong>{" "}
            to set a new one.
          </p>
        ),
      },
      {
        id: "hide-my-email",
        q: "I used Sign in with Apple and hid my email",
        a: (
          <p>
            Your Enra account uses the private relay address Apple made for you.
            Use that address, not your own email, if you sign in with a code or
            password. You can see it in Profile, Settings,{" "}
            <strong>Account and data</strong>.
          </p>
        ),
      },
    ],
  },
  {
    id: "shows",
    title: "Logging and finding shows",
    questions: [
      {
        id: "show-not-listed",
        q: "The show I went to isn’t listed",
        a: (
          <p>
            Log it yourself. Tap <strong>Log</strong> and enter the artist and
            the date. You can add the venue, photos, a rating and notes too.
            This works in any city.
          </p>
        ),
      },
      {
        id: "wrong-listing",
        q: "A listing is wrong or missing",
        a: (
          <p>
            Listings come from an outside provider and can be incomplete or out
            of date. Check the venue’s own site before you travel. If you spot a
            mistake, send us the artist, venue and date.
          </p>
        ),
      },
      {
        id: "edit-log",
        q: "How do I change or remove a concert I logged?",
        a: (
          <p>
            Open it from your Journal. Tap <strong>Edit</strong> to change it,
            or <strong>Remove concert</strong> to delete it.
          </p>
        ),
      },
      {
        id: "location",
        q: "The map doesn’t open near me",
        a: (
          <p>
            Discover covers Los Angeles, New York and New Jersey, and Chicago.
            To center the map on yourself, allow location access for Enra in
            your phone’s settings, then tap the location button on the map.
          </p>
        ),
      },
    ],
  },
  {
    id: "friends",
    title: "Friends and privacy",
    questions: [
      {
        id: "add-friend",
        q: "How do I add a friend?",
        a: (
          <p>
            In Profile, tap <strong>My code and link</strong>. Your friend can
            scan the QR code, type the short code under it, or open a link you
            send. The code on screen refreshes every few minutes and only works
            while that screen is open, so keep it open while they scan.
          </p>
        ),
      },
      {
        id: "who-can-see",
        q: "Who can see the shows I log?",
        a: (
          <p>
            Shows start as Private, which means only you. Set a show to Friends
            and the friends you’ve accepted can see it, photos included. To
            change how new shows start, go to Profile, Settings,{" "}
            <strong>Default log privacy</strong>. Shows you’ve already logged
            stay as they are.
          </p>
        ),
      },
      {
        id: "block",
        q: "How do I remove or block someone?",
        a: (
          <p>
            Open their profile, tap the menu in the top corner, then{" "}
            <strong>Remove friend</strong> or <strong>Block</strong>. They
            aren’t told. To unblock someone, go to Profile, Settings,{" "}
            <strong>Blocked accounts</strong>.
          </p>
        ),
      },
      {
        id: "report",
        q: "How do I report someone or something?",
        a: (
          <p>
            Email <ContactEmail /> with the person’s username and what happened.
            Block them as well if you want to stop any contact now. If someone
            is in danger, contact your local emergency services first.
          </p>
        ),
      },
      {
        id: "notifications",
        q: "I’m not getting notifications",
        a: (
          <p>
            Check that notifications are on for Enra in your phone’s settings.
            Then open Profile, Settings, <strong>Notifications</strong> to
            choose which ones you get.
          </p>
        ),
      },
    ],
  },
  {
    id: "your-data",
    title: "Your account and data",
    questions: [
      {
        id: "export",
        q: "How do I get a copy of my data?",
        a: (
          <p>
            Go to Profile, Settings, <strong>Account and data</strong>,{" "}
            <strong>Export your data</strong>, and tap{" "}
            <strong>Request a copy</strong>. We’ll email a download link to the
            address on your account. The link works for 7 days.
          </p>
        ),
      },
      {
        id: "delete-account",
        q: "How do I delete my account?",
        a: (
          <>
            <p>
              Go to Profile, Settings, <strong>Account and data</strong>, then{" "}
              <strong>Delete account</strong>, and follow the steps. Your
              account is hidden from friends right away. After 30 days your
              profile, logs, photos and friend connections are permanently
              deleted.
            </p>
            <p>
              If you can’t open the app, email <ContactEmail /> from the address
              on your account and ask us to delete it. The{" "}
              <Link href="/enra/privacy#retention">Privacy Policy</Link>{" "}
              explains what we may keep and for how long.
            </p>
          </>
        ),
      },
      {
        id: "restore",
        q: "I deleted my account and want it back",
        a: (
          <p>
            Sign in again within 30 days and tap{" "}
            <strong>Restore account</strong>. After 30 days it can’t be
            recovered.
          </p>
        ),
      },
    ],
  },
];

export default function EnraSupportPage() {
  return (
    <EnraShell>
      <main id="main" className="enra-container enra-legal">
        <div className="enra-legal-head">
          <h1 className="enra-h2">Support</h1>
          <p className="enra-lede">
            Find an answer below, or email us and we’ll help.
          </p>
        </div>

        <nav className="enra-legal-toc" aria-label="On this page">
          <ul>
            {topics.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.title}</a>
              </li>
            ))}
            <li>
              <a href="#contact">Contact us</a>
            </li>
          </ul>
        </nav>

        <div className="enra-legal-body">
          {topics.map((t) => (
            <section
              key={t.id}
              id={t.id}
              className="enra-legal-section"
              aria-labelledby={`${t.id}-title`}
            >
              <h2 id={`${t.id}-title`}>{t.title}</h2>
              {t.questions.map(({ id, q, a }) => (
                <div key={id} id={id} className="enra-question">
                  <h3>{q}</h3>
                  {a}
                </div>
              ))}
            </section>
          ))}

          <section
            id="contact"
            className="enra-legal-section enra-card"
            aria-labelledby="contact-title"
          >
            <h2 id="contact-title">Contact us</h2>
            <p>
              Email <ContactEmail />. For a bug, tell us what you were doing,
              what happened, and which phone you use. A screenshot helps. Please
              don’t send passwords or sign-in codes.
            </p>
            <p>
              You can also write to us from the app: Profile, Settings,{" "}
              <strong>Send feedback</strong>. That includes your app version and
              phone type for us.
            </p>
            <a className="enra-btn enra-btn-primary" href={SUPPORT_HREF}>
              Email support
            </a>
          </section>
        </div>
      </main>
    </EnraShell>
  );
}
