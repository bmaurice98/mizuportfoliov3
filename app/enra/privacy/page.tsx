import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import wordmark from "@/public/enra/brand/wordmark-afterglow.svg";

// Enra's privacy policy. The source text is docs/legal/Privacy_Policy.md in the
// DevMizu-LLC/Enra repo; change both together. The app's sign-in screen and the
// store listings link to this URL.

// Facts the source draft leaves blank. While any is null, the page shows a
// marked placeholder and asks search engines not to index it.
const details: Record<
  | "effectiveDate"
  | "contactEmail"
  | "mailingAddress"
  | "minimumAge"
  | "crashRetention"
  | "analyticsRetention"
  | "backupRetention"
  | "listingsProvider",
  string | null
> = {
  effectiveDate: null,
  contactEmail: null,
  mailingAddress: null,
  minimumAge: null,
  crashRetention: null,
  analyticsRetention: null,
  backupRetention: null,
  listingsProvider: null,
};

const isComplete = Object.values(details).every(Boolean);

const title = "Privacy Policy — Enra";
const description =
  "What information Enra collects, why, who it goes to, and the choices you have.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/enra/privacy" },
  robots: isComplete ? undefined : { index: false },
  openGraph: {
    title,
    description,
    url: "/enra/privacy",
    siteName: "Enra",
    type: "website",
    images: "/enra/opengraph-image",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: "/enra/opengraph-image",
  },
};

function Fact({ name, label }: { name: keyof typeof details; label: string }) {
  return details[name] ?? <mark className="enra-blank">[{label}]</mark>;
}

function ContactEmail() {
  return details.contactEmail ? (
    <a href={`mailto:${details.contactEmail}`}>{details.contactEmail}</a>
  ) : (
    <Fact name="contactEmail" label="contact email" />
  );
}

const providers = [
  ["Supabase", "Database, sign-in, file storage and server functions"],
  ["Expo (650 Industries)", "App delivery and the push notification service"],
  [
    "Apple and Google",
    "Sign in with Apple and Google sign-in; delivering push notifications (Apple Push Notification service, Firebase Cloud Messaging)",
  ],
  ["Sentry", "Crash and error reports"],
  ["PostHog", "Product analytics"],
  ["Mapbox", "Map display"],
  [
    "Resend",
    "Sending sign-in and account emails, and forwarding in-app feedback to our inbox",
  ],
];

const sections: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "you-give-us",
    title: "Information you give us",
    body: (
      <>
        <p>
          <strong>Account.</strong> Your email address, and a password if you
          choose email and password sign-in. If you sign in with Apple or
          Google, we receive your email address and an account identifier from
          them. With Sign in with Apple you can choose to share a private relay
          address instead of your real email.
        </p>
        <p>
          <strong>Profile.</strong> Your display name, username, bio, profile
          photo, and favorite artists. Your display name, username, bio, and
          profile photo are visible to your friends and to people you connect
          with. Favorite artists are visible only to you and your accepted
          friends.
        </p>
        <p>
          <strong>Show logs.</strong> The artists, venue, date and title of a
          show, your rating, and an optional private note. Each log is Private
          (only you) or Friends (your accepted friends). The default is
          Private, and you can change it per log.
        </p>
        <p>
          <strong>Photos.</strong> Photos you choose from your photo library to
          attach to a log. Enra only reads the photos you pick. A photo is
          visible to the same people as the log it belongs to.
        </p>
        <p>
          <strong>Friends.</strong> The friend requests you send, accept and
          decline, and the people you block. Friend connections are mutual:
          someone becomes your friend only when both of you agree.
        </p>
        <p>
          <strong>Saved shows and invitations.</strong> The shows you save,
          which only you can see. If you invite friends to a show, we keep the
          show, the friends you chose, your message and their answers. An
          invited friend sees your invitation and their own answer. Only you
          see everyone&apos;s answers.
        </p>
        <p>
          <strong>Messages to us.</strong> If you email us, we keep the email
          and our reply. If you send feedback in the app (Settings &gt; Send
          feedback), we keep the reason you chose and your message, together
          with your account, the app version and your device type (iOS or
          Android), so we can follow up and fix problems.
        </p>
      </>
    ),
  },
  {
    id: "collected-automatically",
    title: "Information collected automatically",
    body: (
      <>
        <p>
          <strong>Crash reports.</strong> When the app crashes or hits an
          error, it sends a report to Sentry, our crash-reporting provider. The
          report includes the app version, device model, operating system
          version and your account ID. Before the report leaves your phone, the
          app removes note text, email addresses, sign-in tokens, file paths
          and precise coordinates. We have also turned off IP address storage
          in Sentry.
        </p>
        <p>
          <strong>Product analytics.</strong> The app sends a small, fixed set
          of usage events to PostHog, our analytics provider. Examples are
          &ldquo;a show was logged&rdquo; or &ldquo;the map was opened&rdquo;.
          Events carry only simple values such as yes or no. They never contain
          your notes, names, photos or location. Analytics use a random ID that
          is not linked to your account, email or profile. We have turned off
          IP address storage and location lookup in PostHog, and we do not use
          session recording.
        </p>
        <p>
          <strong>Notifications.</strong> If you allow notifications, we store
          a push token for your device so we can tell you about friend
          requests, accepted requests, concert invitations and their answers,
          and shows you saved that are about to start. You can turn
          notifications off in the app or in your phone&apos;s settings.
        </p>
      </>
    ),
  },
  {
    id: "device-access",
    title: "Location, camera and photos",
    body: (
      <>
        <p>
          <strong>Location.</strong> If you allow location access, Enra uses
          your phone&apos;s location only on the map: to open it on the nearest
          city Enra covers, and to center it on where you are when you tap the
          location button. Your exact position is not sent to our servers or
          saved to your account. When you browse the map, the app asks our
          servers for shows in the area on screen. After you center the map on
          yourself, that area is around where you are, at about neighborhood or
          district level, so it tells us your approximate location. We use it
          only to find shows in that area and do not save it to your account.
          You can use Enra with location turned off.
        </p>
        <p>
          The map is provided by Mapbox. To show the map, the app downloads map
          data from Mapbox, which, like any web server, receives your
          device&apos;s IP address and the area being shown. We have turned off
          the optional usage and location reporting built into Mapbox&apos;s
          map software.
        </p>
        <p>
          <strong>Camera.</strong> Enra uses the camera only to scan a
          friend&apos;s QR code in person. Camera images are not saved or sent
          anywhere.
        </p>
        <p>
          <strong>Photo library.</strong> Enra uses the photo library only when
          you pick a photo to add to a log or to your profile.
        </p>
        <p>
          <strong>Calendar.</strong> Enra does not read your calendar and does
          not ask for access to it. When you choose Add to calendar, the
          show&apos;s details go to the calendar you pick, and nothing is added
          until you save it there.
        </p>
        <p>
          You can change any of these permissions at any time in your
          phone&apos;s settings.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use information",
    body: (
      <>
        <p>We use your information to:</p>
        <ul>
          <li>run your account and sign you in;</li>
          <li>
            save your logs and photos, and show them to you and to the friends
            you choose;
          </li>
          <li>
            connect you with friends and send the notifications you allow;
          </li>
          <li>
            send sign-in codes and account emails, such as your data export
            link;
          </li>
          <li>find and fix crashes and errors;</li>
          <li>
            understand, in aggregate, which features are used so we can improve
            them;
          </li>
          <li>
            keep Enra safe, including enforcing blocks, and meet our legal
            obligations.
          </li>
        </ul>
        <p>
          We do not use your information for advertising, and we do not sell it
          or share it for cross-context behavioral advertising.
        </p>
        <p>
          If you are in the European Economic Area or the UK, the legal bases
          are:
        </p>
        <ul>
          <li>performance of our contract with you, to provide the app;</li>
          <li>
            our legitimate interests, for crash reports, aggregate analytics
            and safety;
          </li>
          <li>
            your consent, for device permissions and notifications, which you
            can withdraw at any time;
          </li>
          <li>legal obligation, where the law requires it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share information with",
    body: (
      <>
        <p>
          <strong>Other Enra users.</strong> Your friends see your profile and
          the logs you set to Friends. People you connect with see your
          profile. Friends you invite to a show see that invitation. Blocked
          users cannot see your profile or logs.
        </p>
        <p>
          <strong>Service providers.</strong> These companies process
          information on our behalf and only to provide their service to us:
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">Provider</th>
              <th scope="col">What it does for Enra</th>
            </tr>
          </thead>
          <tbody>
            {providers.map(([name, role]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{role}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <strong>Show listings.</strong> Show, artist and venue listings come
          from event data providers, currently{" "}
          <Fact name="listingsProvider" label="listings provider" />. Our
          servers fetch those listings on a schedule. We do not send providers
          your account details, your logs or your location. If you open a
          ticket or event link, the provider&apos;s own privacy policy applies
          on its site.
        </p>
        <p>
          <strong>Legal and safety.</strong> We may disclose information if the
          law requires it, or to protect the rights, safety or property of our
          users, DevMizu or others.
        </p>
        <p>
          <strong>Business transfers.</strong> If DevMizu is involved in a
          merger, acquisition or sale of assets, your information may be
          transferred as part of that deal. This policy will continue to apply
          to it.
        </p>
        <p>
          We do not otherwise share your personal information with third
          parties.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep information",
    body: (
      <ul>
        <li>
          <strong>Account, profile, logs, photos and in-app feedback:</strong>{" "}
          for as long as you have an account. See{" "}
          <a href="#your-choices">section 7</a> for what happens when you
          delete it. In-app feedback is also emailed to us, and we may keep
          that email after your account is deleted.
        </li>
        <li>
          <strong>Crash reports:</strong>{" "}
          <Fact name="crashRetention" label="crash report retention" />, then
          deleted by Sentry.
        </li>
        <li>
          <strong>Analytics events:</strong>{" "}
          <Fact name="analyticsRetention" label="analytics retention" />. They
          are not linked to your account.
        </li>
        <li>
          <strong>Push tokens:</strong> the app attempts to deactivate this
          device&apos;s token when you sign out. Tokens are also deactivated
          when you turn off notifications or start account deletion, and when
          the same device registers for another account.
        </li>
        <li>
          <strong>Backups:</strong> deleted data can remain in encrypted
          database backups for up to{" "}
          <Fact name="backupRetention" label="backup retention" /> before those
          backups expire.
        </li>
      </ul>
    ),
  },
  {
    id: "your-choices",
    title: "Your choices and rights",
    body: (
      <>
        <p>
          <strong>Export.</strong> In the app, go to Profile, then Export your
          data. We email you a link to a copy of your logs, milestones and
          friends list. Photos are available as a separate download.
        </p>
        <p>
          <strong>Edit.</strong> You can change your profile and your logs, and
          each log&apos;s audience, at any time in the app.
        </p>
        <p id="delete-account">
          <strong>Delete.</strong> In the app, go to Profile, then Delete
          account. Your account is hidden from friends right away. You then
          have 30 days to change your mind: signing back in during that time
          restores the account. After 30 days, your account, profile, logs,
          photos and friend connections are permanently deleted. Copies in
          backups expire as described in <a href="#retention">section 6</a>.
        </p>
        <p>
          <strong>Permissions and notifications.</strong> You can turn
          location, camera, photos and notifications on or off in your
          phone&apos;s settings.
        </p>
        <p>
          <strong>Privacy rights where you live.</strong> Depending on where
          you live, you may have the right to:
        </p>
        <ul>
          <li>access, correct or delete your personal information;</li>
          <li>get a copy of it in a portable format;</li>
          <li>object to or restrict some uses of it;</li>
          <li>withdraw consent;</li>
          <li>not be discriminated against for using these rights.</li>
        </ul>
        <p>
          California residents have these rights under the CCPA. We do not sell
          or share personal information as the CCPA defines those terms, and we
          do not use sensitive personal information to infer characteristics
          about you.
        </p>
        <p>
          To use a right that the app does not already cover, email{" "}
          <ContactEmail />. We may need to confirm that the account is yours
          before we act. If you are in the EEA or the UK, you can also complain
          to your local data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <>
        <p>
          Information moves between the app and our servers only over encrypted
          connections (HTTPS). Access to your data on our servers is limited by
          database rules, so other users can read only what you have shared
          with them. Photos are served through short-lived links.
        </p>
        <p>
          Sign-in tokens on your phone are kept in the device&apos;s secure
          storage. Log drafts stay on your device and are removed when you sign
          out.
        </p>
        <p>
          No system is perfectly secure. If we learn of a breach that affects
          your information, we will notify you as the law requires.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Enra is not meant for children under{" "}
        <Fact name="minimumAge" label="minimum age" />, and we do not knowingly
        collect personal information from them. If you believe a child under{" "}
        <Fact name="minimumAge" label="minimum age" /> has an account, email{" "}
        <ContactEmail /> and we will delete it.
      </p>
    ),
  },
  {
    id: "international",
    title: "International users",
    body: (
      <p>
        DevMizu is based in the United States, and our service providers may
        process information in the United States and other countries. Those
        countries may have different data protection laws from where you live.
        Where the law requires it, we rely on appropriate safeguards, such as
        standard contractual clauses, for these transfers.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change this policy, we will update the effective date above. If a
        change is significant, we will also tell you in the app or by email
        before it takes effect.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <address>
        DevMizu LLC
        <br />
        <Fact name="mailingAddress" label="mailing address" />
        <br />
        <ContactEmail />
      </address>
    ),
  },
];

export default function EnraPrivacyPage() {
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
          <h1 className="enra-h2">Privacy Policy</h1>
          <p className="enra-legal-date">
            Effective <Fact name="effectiveDate" label="effective date" />
          </p>
          <p className="enra-lede">
            Enra is a concert journal. You log the shows you go to, keep photos
            with them, and share them with friends if you choose. Enra is made
            by DevMizu LLC (&ldquo;DevMizu&rdquo;, &ldquo;we&rdquo;,
            &ldquo;us&rdquo;). This policy explains what information Enra
            collects, why, who it goes to, and the choices you have.
          </p>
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
          <section className="enra-card" aria-labelledby="short-version">
            <h2 id="short-version" className="enra-h3">
              The short version
            </h2>
            <ul className="enra-checks">
              <li>
                Your logs are private by default. Friends see a log only if you
                set it to Friends.
              </li>
              <li>
                We do not sell your information, and we do not use it for
                advertising.
              </li>
              <li>
                We do not track you across other companies&apos; apps or
                websites.
              </li>
              <li>
                You can export your data and delete your account from inside
                the app.
              </li>
            </ul>
          </section>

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
            <Link href="/">DevMizu</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
