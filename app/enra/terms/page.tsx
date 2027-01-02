import Link from "next/link";
import {
  ContactAddress,
  ContactEmail,
  LegalPage,
  pageMetadata,
  MINIMUM_AGE,
  type LegalSection,
} from "../legal";

// The source text is apps/website/terms/index.html in the DevMizu-LLC/Enra
// repo; change both together.

export const metadata = pageMetadata(
  "Terms of Service — Enra",
  "The agreement between you and DevMizu LLC for using Enra.",
  "/enra/terms",
);

const sections: LegalSection[] = [
  {
    id: "eligibility",
    title: "Who may use Enra",
    body: (
      <>
        <p>
          Enra is not meant for children under {MINIMUM_AGE}. By using Enra you
          confirm that you meet that age and that you can form a binding
          contract, or that a parent or guardian has agreed to these terms for
          you where the law requires it.
        </p>
        <p>
          You may browse upcoming shows as a guest. Logging a show, saving a
          show, connecting with friends, and keeping a journal require an
          account.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <>
        <p>
          You can sign in with an email one-time code, email and password, Sign
          in with Apple, or Google. Keep your sign-in details private. You are
          responsible for activity on your account.
        </p>
        <p>
          Give accurate account information and keep it up to date. One person
          should use one account. Tell us at <ContactEmail /> if you think
          someone else is using your account.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "The service",
    body: (
      <>
        <p>Enra lets you:</p>
        <ul>
          <li>
            log concerts you attended, including artists, venue, date, rating,
            notes, and photos;
          </li>
          <li>see those logs on your own map and in your journal;</li>
          <li>
            browse upcoming live music in the cities Enra covers, and save
            shows;
          </li>
          <li>
            connect with friends by QR code or share link, and see logs they
            share with friends;
          </li>
          <li>block someone, export your data, and delete your account.</li>
        </ul>
        <p>
          Logs are Private by default. You can set a log to Friends. There is no
          public audience, no followers, and no people search. Friendship is
          mutual.
        </p>
        <p>
          Show, artist, and venue listings come from event data providers and
          from a sample catalog while those feeds are being connected. Listings
          can be incomplete, delayed, or wrong. Manual logging works without a
          listing. Ticket and event links open the other party’s site, and their
          terms apply there.
        </p>
        <p>
          We may change, pause, or stop features. We will try to give notice of
          a material change when we reasonably can.
        </p>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Your content",
    body: (
      <>
        <p>
          You keep ownership of the concert logs, notes, photos, profile
          details, and other content you add (“your content”). You give DevMizu
          a limited license to host, store, back up, process, and display your
          content only as needed to run Enra: to show it to you, to show a
          Friends log to your accepted friends, to operate Connect, and to
          provide export, deletion, support, and safety.
        </p>
        <p>
          Photos follow the log they belong to. There is no separate audience
          for a single photo. Profile details are visible to your friends and to
          people you connect with.
        </p>
        <p>
          If you send us a photo of a venue, you allow us to show it to everyone
          who uses Enra, until you delete your account or ask us to remove it.
        </p>
        <p>You confirm that:</p>
        <ul>
          <li>
            you have the rights to post your content, including photos you
            attach;
          </li>
          <li>
            your content does not violate these terms or anyone else’s rights;
          </li>
          <li>
            you will not upload unlawful, harassing, hateful, or sexually
            exploitative material.
          </li>
        </ul>
        <p>
          We may remove content or restrict an account if we reasonably believe
          it breaks these terms or the law, or to protect users, DevMizu, or
          others.
        </p>
      </>
    ),
  },
  {
    id: "friends",
    title: "Friends, blocking, and feedback",
    body: (
      <>
        <p>
          You add friends in person with a QR code or with a share link.
          Scanning a valid in-person code can create the friendship immediately.
          A share link is a request the other person must accept. Removing a
          friend is silent and ends the friendship.
        </p>
        <p>
          You can block someone. A block you made is visible to you, with a way
          to unblock. If someone blocked you, their profile and related Connect
          paths look unavailable. Blocking is meant to stop further contact
          through Enra.
        </p>
        <p>
          You can send feedback from Settings. For abuse, rights complaints, or
          other legal notices, email <ContactEmail />.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>use Enra for anything unlawful, or to harm or harass anyone;</li>
          <li>impersonate another person or misrepresent who you are;</li>
          <li>
            try to access another person’s account, logs, photos, or data;
          </li>
          <li>scrape, overload, or interfere with Enra or its providers;</li>
          <li>reverse engineer the apps except where the law allows it;</li>
          <li>upload malware, or use Enra to send spam;</li>
          <li>
            use Enra’s name or marks without permission, except to refer to the
            app.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    body: (
      <>
        <p>
          The <Link href="/enra/privacy">Privacy Policy</Link> explains what
          information Enra collects, why, who it goes to, and the choices you
          have. Using Enra means that policy applies.
        </p>
      </>
    ),
  },
  {
    id: "export-and-deletion",
    title: "Export and deleting your account",
    body: (
      <>
        <p>
          You can request an export of your data from Profile. The export lists
          your photos but does not include the photo files. The Privacy Policy
          describes what the export includes and how to get those files.
        </p>
        <p>
          You can delete your account from Profile. Deletion starts a 30-day
          grace period. The account is hidden from friends right away. Signing
          back in during those 30 days restores the account. After 30 days, the
          account, profile, logs, photos, and friend connections are permanently
          deleted. There is no “delete immediately” option. Copies in backups
          expire as the Privacy Policy describes.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "Our intellectual property",
    body: (
      <>
        <p>
          Enra, the Enra name, wordmark, and the apps’ design are owned by
          DevMizu or its licensors. These terms do not give you any right to use
          them except to use the service as offered.
        </p>
      </>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party services",
    body: (
      <>
        <p>
          Enra uses other companies to run, including sign-in, hosting, maps,
          crash reporting, analytics, and push delivery. Their services have
          their own terms. If you download Enra from the Apple App Store or
          Google Play, that store’s terms also apply to the download.
        </p>
        <p>
          Maps are provided by Mapbox. Mapbox attribution appears on the map.
          Event listings and ticket links may come from third-party providers.
        </p>
      </>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <>
        <p>
          Enra is provided “as is” and “as available.” To the fullest extent
          permitted by law, DevMizu disclaims warranties of merchantability,
          fitness for a particular purpose, and non-infringement. We do not
          promise that listings are complete or accurate, that the apps will be
          uninterrupted, or that every show you want will appear.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: (
      <>
        <p>
          To the fullest extent permitted by law, DevMizu is not liable for
          indirect, incidental, special, consequential, or punitive damages, or
          for lost profits, data, or goodwill, arising from your use of Enra.
          Our total liability for claims relating to Enra is limited to the
          greater of US$100 or the amount you paid for Enra in the 12 months
          before the claim. Some places do not allow certain limits, so some of
          these limits may not apply to you.
        </p>
      </>
    ),
  },
  {
    id: "indemnity",
    title: "Indemnity",
    body: (
      <>
        <p>
          You will defend and indemnify DevMizu against claims arising from your
          content, your misuse of Enra, or your breach of these terms, to the
          extent permitted by law.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    title: "Suspension and termination",
    body: (
      <>
        <p>
          You may stop using Enra at any time and may delete your account as
          described above. We may suspend or end access if you break these
          terms, if we must do so by law, or if we stop offering Enra. Sections
          that by their nature should survive, including content licenses needed
          to finish deletion, disclaimers, and liability limits, continue after
          termination.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <>
        <p>
          If we change these terms, we will update the effective date above. If
          a change is significant, we will also tell you in the app or by email
          before it takes effect. Continued use after the effective date means
          you accept the updated terms.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law",
    body: (
      <>
        <p>
          These terms are governed by the laws of the State of California,
          without regard to conflict-of-law rules. The state and federal courts
          in Los Angeles County, California have exclusive jurisdiction, except
          where the law where you live gives you a right to bring a claim
          elsewhere.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <ContactAddress />,
  },
];

export default function EnraTermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      sections={sections}
      intro={
        <>
          <p className="enra-lede">
            Enra is a live-music journal. You log the shows you go to, keep
            photos and notes with them, find upcoming shows, and share logs with
            friends if you choose. Enra is made by DevMizu LLC (“DevMizu”, “we”,
            “us”). These terms are the agreement between you and DevMizu for
            using the Enra apps and related pages.
          </p>
          <p className="enra-lede">
            By creating an account or using Enra, you agree to these terms and
            to the <Link href="/enra/privacy">Privacy Policy</Link>. If you do
            not agree, do not use Enra.
          </p>
        </>
      }
    />
  );
}
