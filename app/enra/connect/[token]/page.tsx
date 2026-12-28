import type { Metadata } from "next";
import Image from "next/image";
import appIcon from "@/public/enra/brand/icon-afterglow.svg";
import { EnraShell } from "../../EnraShell";
import { ContactEmail, pageMetadata } from "../../legal";

// Where a friend link from Enra lands: Copy link and Share link in the app
// send https://devmizu.tech/enra/connect/<token>. Messaging apps only make web
// addresses tappable, so this page hands over to the app's own link. The app
// builds this URL (apps/mobile/src/lib/connect-token.ts in DevMizu-LLC/Enra),
// so keep the path stable.
//
// The token lets someone send a friend request. The page never looks it up,
// so it can't say whose link it is or whether it still works; the app does.

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/;

export const metadata: Metadata = {
  // Previews name Enra's home page, so the token is not copied into them.
  ...pageMetadata(
    "Add me as a friend on Enra",
    "Open this link on your phone to add your friend on Enra.",
    "/enra",
  ),
  alternates: {},
  robots: { index: false, follow: false },
  // The address holds the token, so no other site gets it as a referrer.
  referrer: "no-referrer",
};

export default async function ConnectPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const valid = TOKEN_PATTERN.test(token);

  return (
    <EnraShell>
      <main id="main" className="enra-container enra-connect">
        <Image src={appIcon} alt="" width={88} height={88} className="enra-app-icon" priority />
        {valid ? (
          <>
            <h1 className="enra-h2">Add your friend on Enra</h1>
            <p className="enra-body-muted">
              Open Enra to see who sent this link and send them a friend request.
            </p>
            <a className="enra-btn enra-btn-primary" href={`enra://connect/${token}`}>
              Open Enra
            </a>
            <div className="enra-connect-help">
              <h2 className="enra-h3">Nothing happened?</h2>
              <p className="enra-body-muted">
                Enra needs to be on this phone. It’s in early testing and not in
                the app stores yet. To ask for access, email <ContactEmail />.
                Once it’s installed, open this link again.
              </p>
            </div>
          </>
        ) : (
          <>
            <h1 className="enra-h2">This link isn’t complete</h1>
            <p className="enra-body-muted">
              Part of it may have been cut off. Ask your friend to send it again.
            </p>
          </>
        )}
      </main>
    </EnraShell>
  );
}
