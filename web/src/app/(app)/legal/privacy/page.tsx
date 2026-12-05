import Link from "next/link";
import { DraftBanner, Fill, LegalSection } from "@/components/legal";

export const metadata = { title: "Privacy Policy — Dwell" };

export default function PrivacyPage() {
  return (
    <article className="rise mx-auto max-w-3xl py-4">
      <h1 className="text-2xl font-bold">Privacy Policy</h1>
      <p className="muted mt-1 text-sm">
        Dwell · Last updated <Fill>month, day, year</Fill> · Applies to dwell.app and the Dwell web app
      </p>

      <div className="mt-4">
        <DraftBanner />
      </div>

      <LegalSection n={1} title="Who this covers">
        <p>
          Dwell is operated by <Fill>legal entity name</Fill> (&ldquo;we&rdquo;). This
          policy explains what we collect when a carrier uses the Dwell web app,
          why, and the choices available. Carriers are our customers; drivers,
          dispatchers and other people whose information appears in uploaded
          documents or event data are &ldquo;data subjects&rdquo; usually represented by
          the carrier.
        </p>
      </LegalSection>

      <LegalSection n={2} title="Information we collect">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Account information</strong> — name, work email, password hash,
            role, and carrier details such as company name, MC number and fleet size.
          </li>
          <li>
            <strong>Documents you upload</strong> — rate confirmations and related
            paperwork, including the load, broker, facility, appointment, detention
            terms and dollar amounts they contain.
          </li>
          <li>
            <strong>Operational data</strong> — dwell events, stop and facility
            visits, driver names and identifiers, and claim drafts, approvals and
            messages created in the app.
          </li>
          <li>
            <strong>Usage and device data</strong> — pages viewed, actions taken,
            approximate location derived from IP address, browser and device type,
            and error logs, kept to operate and secure the service.
          </li>
        </ul>
        <p className="muted">
          The current preview uses fixture data only; nothing you type on this
          site is stored by us.
        </p>
      </LegalSection>

      <LegalSection n={3} title="How we use information">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>to extract contract terms, detect dwell and draft claims for your review;</li>
          <li>to operate accounts, roles and approvals, and to support your team;</li>
          <li>to send a claim to a broker only when an authorized person approves it;</li>
          <li>to secure the service, prevent fraud and abuse, and debug problems;</li>
          <li>to produce de-identified aggregate analytics about detention recovery, and</li>
          <li>to comply with law and enforce our Terms.</li>
        </ul>
        <p>
          We do not sell personal information, and we do not use your documents to
          train third-party AI models.
        </p>
      </LegalSection>

      <LegalSection n={4} title="AI processing">
        <p>
          To read documents and draft claims, content you upload — including text
          extracted from rate confirmations — may be sent to a contracted AI model
          provider as a subprocessor acting on our instructions. Prompts and
          outputs are handled under a data-processing agreement that limits use to
          providing the model service to us. Extracted amounts and citations are
          surfaced in the app with their source so a person can check them before
          any claim is approved.
        </p>
      </LegalSection>

      <LegalSection n={5} title="Who we share with">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Brokers and counterparties</strong> — only the claim content you
            approve and send, to the recipient you choose.
          </li>
          <li>
            <strong>Service providers</strong> — hosting, database, email delivery,
            error monitoring and AI model processing, each bound to use data only
            for our service. A current list is available on request.
          </li>
          <li>
            <strong>Legal and safety</strong> — when required by law or to protect
            rights, safety or the integrity of the service.
          </li>
          <li>
            <strong>Business transfers</strong> — in a merger or acquisition, subject
            to this policy.
          </li>
        </ul>
      </LegalSection>

      <LegalSection n={6} title="Retention">
        <p>
          We keep account and claim data while your account is active and for{" "}
          <Fill>retention period</Fill> afterwards so you can export records. Uploaded
          documents are deleted when you delete them or when your account closes,
          subject to backup windows and legal retention duties. Preview fixture
          data is not real and never leaves the build.
        </p>
      </LegalSection>

      <LegalSection n={7} title="Security">
        <p>
          We use encryption in transit, access controls, per-role permissions and
          audit logging. No system is perfectly secure; if we become aware of a
          breach affecting your data we will notify you as required by applicable
          law.
        </p>
      </LegalSection>

      <LegalSection n={8} title="Driver and third-party information">
        <p>
          The carrier decides what driver and load information to upload. We
          process it as the carrier&rsquo;s service provider and follow the
          carrier&rsquo;s instructions. Drivers should raise requests about their data
          with their carrier first; we will assist the carrier in responding.
        </p>
      </LegalSection>

      <LegalSection n={9} title="Your choices and rights">
        <p>
          Depending on where you live you may have rights to access, correct,
          delete, or port your information, and to limit certain uses. Account
          owners can export or delete account data in the app once those controls
          ship; until then, contact us. Residents of California and other states
          with consumer privacy laws can exercise these rights by emailing{" "}
          <Fill>privacy contact email</Fill>. We will not discriminate against you
          for exercising a right.
        </p>
      </LegalSection>

      <LegalSection n={10} title="Cookies">
        <p>
          The app uses strictly necessary cookies for sign-in sessions and
          preferences. We do not use advertising cookies. If analytics cookies are
          added later, this section and a consent control will be updated first.
        </p>
      </LegalSection>

      <LegalSection n={11} title="Children">
        <p>
          The service is for businesses and is not directed to anyone under 16. We
          do not knowingly collect children&rsquo;s data.
        </p>
      </LegalSection>

      <LegalSection n={12} title="International transfers">
        <p>
          Data is processed in the United States. If we process data from other
          countries, we use appropriate safeguards such as standard contractual
          clauses.
        </p>
      </LegalSection>

      <LegalSection n={13} title="Changes">
        <p>
          We may update this policy. Material changes are posted here and
          announced to account owners; the &ldquo;last updated&rdquo; date above always
          reflects the current version.
        </p>
      </LegalSection>

      <LegalSection n={14} title="Contact">
        <p>
          Privacy questions: <Fill>privacy contact email</Fill>. Mailing address:{" "}
          <Fill>business address</Fill>.
        </p>
      </LegalSection>

      <p className="muted mt-10 text-xs">
        See also the{" "}
        <Link href="/legal/terms" className="ulink">
          Terms Of Service
        </Link>
        .
      </p>
    </article>
  );
}
