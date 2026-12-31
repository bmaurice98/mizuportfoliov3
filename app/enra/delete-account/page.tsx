import Link from "next/link";
import { EnraShell } from "../EnraShell";
import { CONTACT_EMAIL, ContactEmail, pageMetadata } from "../legal";

// The account deletion address given to Google Play (Data safety form). Keep
// this URL stable. The text is also in apps/website/delete-account in
// DevMizu-LLC/Enra, and must agree with the privacy policy: change them
// together.

export const metadata = pageMetadata(
  "Delete your account — Enra",
  "How to delete your Enra account and the data in it, from the app or by email.",
  "/enra/delete-account",
);

const DELETE_HREF = `mailto:${CONTACT_EMAIL}?subject=Delete%20my%20Enra%20account`;

const sections: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "by-email",
    title: "Ask by email",
    body: (
      <p>
        You do not need the app. Email{" "}
        <a href={DELETE_HREF}>{CONTACT_EMAIL}</a> from the address you use for
        Enra, with the subject “Delete my Enra account”. If you signed in with
        Apple and hid your email, say so and include your display name. We may
        ask you to confirm that the account is yours.
      </p>
    ),
  },
  {
    id: "in-the-app",
    title: "Delete it in the app",
    body: (
      <ol>
        <li>Open Enra and sign in.</li>
        <li>Go to Profile, then Settings, then Account and data.</li>
        <li>Choose Delete account and confirm.</li>
      </ol>
    ),
  },
  {
    id: "what-happens",
    title: "What happens next",
    body: (
      <ul>
        <li>Your account is hidden from friends right away.</li>
        <li>
          You have 30 days to change your mind. Signing back in during that time
          lets you restore the account.
        </li>
        <li>
          After 30 days we permanently delete your account, profile, logs,
          notes, ratings, photos, videos, venue locations, saved shows,
          invitations and friend connections.
        </li>
      </ul>
    ),
  },
  {
    id: "what-we-keep",
    title: "What we may keep",
    body: (
      <ul>
        <li>
          Encrypted database backups, for up to 7 days after the deletion.
        </li>
        <li>Crash reports, for up to 30 days.</li>
        <li>
          Analytics events, for up to one year. They are not linked to your
          account.
        </li>
        <li>
          Emails you sent us, including feedback and reports sent from the app.
        </li>
      </ul>
    ),
  },
  {
    id: "some-data",
    title: "Delete some of your data and keep your account",
    body: (
      <p>
        You can delete any concert log, with its photos, videos and notes, in
        the app. For anything else, email <ContactEmail />. The{" "}
        <Link href="/enra/privacy">Privacy Policy</Link> has the details.
      </p>
    ),
  },
];

export default function EnraDeleteAccountPage() {
  return (
    <EnraShell>
      <main id="main" className="enra-container enra-legal">
        <div className="enra-legal-head">
          <h1 className="enra-h2">Delete your Enra account</h1>
          <p className="enra-lede">
            You can delete your Enra account, and the data in it, from the app
            or by email. Enra is made by DevMizu LLC.
          </p>
        </div>

        <nav className="enra-legal-toc" aria-label="On this page">
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="enra-legal-body">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="enra-legal-section"
              aria-labelledby={`${s.id}-title`}
            >
              <h2 id={`${s.id}-title`}>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </main>
    </EnraShell>
  );
}
