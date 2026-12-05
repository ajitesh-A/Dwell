import Link from "next/link";
import { DraftBanner, Fill, LegalSection } from "@/components/legal";

export const metadata = { title: "Terms Of Service — Dwell" };

export default function TermsPage() {
  return (
    <article className="rise mx-auto max-w-3xl py-4">
      <h1 className="text-2xl font-bold">Terms Of Service</h1>
      <p className="muted mt-1 text-sm">
        Dwell · Last updated <Fill>month, day, year</Fill> · Effective <Fill>month, day, year</Fill>
      </p>

      <div className="mt-4">
        <DraftBanner />
      </div>

      <LegalSection n={1} title="Who we are">
        <p>
          &ldquo;Dwell&rdquo; is a detention-recovery service operated by{" "}
          <Fill>legal entity name</Fill>, a <Fill>state</Fill> limited liability
          company (&ldquo;Dwell,&rdquo; &ldquo;we,&rdquo; &ldquo;us&rdquo;). &ldquo;You&rdquo;
          means the carrier (motor carrier, freight broker-side fleet, or other
          business) that accepts these Terms, and the individuals it authorizes
          to use the service.
        </p>
        <p>
          By creating an account or using the service you agree to these Terms.
          If you accept on behalf of a business, you represent that you are
          authorized to bind it.
        </p>
      </LegalSection>

      <LegalSection n={2} title="The service">
        <p>
          Dwell helps you find and claim driver detention: it reads the rate
          confirmation documents you upload, identifies detention and accessorial
          terms, detects dwell events from the data you provide, computes a draft
          claim, and presents it for your review.
        </p>
        <p>
          <strong>Humans decide.</strong> Drafts, extracted dollar amounts and
          supporting citations are assistance, not a determination of what you are
          owed. No claim is sent to a broker unless a person on your account
          approves it, and sending is a separate, confirmed action. You are
          responsible for reviewing every claim before it goes out.
        </p>
        <p>
          The service does not provide legal advice and does not guarantee that
          any broker will pay a claim. Recovery depends on the terms of your
          contracts and the broker&rsquo;s response.
        </p>
      </LegalSection>

      <LegalSection n={3} title="Accounts and security">
        <p>
          You must provide accurate account information, keep credentials
          confidential, and notify us promptly of unauthorized use. You are
          responsible for activity under your accounts and for keeping each
          member&rsquo;s role appropriate to their job. Roles are described on the
          Admin page: owners manage billing and members, dispatchers work claims,
          viewers read only.
        </p>
      </LegalSection>

      <LegalSection n={4} title="Your documents and content">
        <p>
          You retain ownership of the rate confirmations, invoices, load data and
          other materials you upload (&ldquo;Customer Content&rdquo;). You grant us a
          limited license to host, process, analyze and transmit Customer Content
          solely to provide the service to you — including sending document
          excerpts to our AI subprocessors, as described in the{" "}
          <Link href="/legal/privacy" className="ulink">
            Privacy Policy
          </Link>
          , and to brokers only when you approve and send a claim.
        </p>
        <p>
          You represent that you have the right to upload Customer Content,
          including any driver or customer information in it, and that our use of
          it as described does not violate law or contract.
        </p>
      </LegalSection>

      <LegalSection n={5} title="Acceptable use">
        <p>You agree not to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>use the service to submit fraudulent, inflated or unsupported claims, or to bill the same detention period twice;</li>
          <li>upload content you are not authorized to share, or personal information beyond what is needed to recover your claim;</li>
          <li>reverse engineer, scrape, or attempt to access accounts or data that are not yours;</li>
          <li>use the service in violation of applicable law, including the FMCSA regulations that apply to your operation.</li>
        </ul>
      </LegalSection>

      <LegalSection n={6} title="Fees">
        <p>
          Fees, billing period and plan limits are set out in your order form or
          plan page and are <Fill>pricing term</Fill> unless stated otherwise. The
          current preview is free and processes fixture data only.
        </p>
      </LegalSection>

      <LegalSection n={7} title="Intellectual property">
        <p>
          The service, including its software, designs and aggregate analytics
          derived from use (in de-identified form), belongs to us. You receive a
          non-exclusive, non-transferable right to use the service during your
          subscription. Nothing in these Terms transfers ownership of Customer
          Content to us.
        </p>
      </LegalSection>

      <LegalSection n={8} title="Confidentiality">
        <p>
          Each party will protect the other&rsquo;s non-public information with the
          same care it uses for its own confidential information, and use it only
          to perform under these Terms.
        </p>
      </LegalSection>

      <LegalSection n={9} title="Disclaimers">
        <p>
          The service is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; To the
          maximum extent permitted by law we disclaim all implied warranties,
          including merchantability, fitness for a particular purpose and
          non-infringement. We do not warrant that extraction from any particular
          document is error-free, that coverage is complete, or that a broker will
          accept a claim.
        </p>
      </LegalSection>

      <LegalSection n={10} title="Limitation of liability">
        <p>
          To the maximum extent permitted by law, neither party is liable for
          indirect, incidental, special, consequential or punitive damages, or
          for lost profits or lost detention revenue. Our aggregate liability
          arising out of these Terms is limited to{" "}
          <Fill>liability cap — e.g. fees paid in the 12 months before the claim</Fill>.
          These limits do not apply to fraud, willful misconduct, or
          indemnification obligations.
        </p>
      </LegalSection>

      <LegalSection n={11} title="Indemnity">
        <p>
          You will defend and indemnify us against third-party claims arising from
          Customer Content you upload, claims you approve and send, or your breach
          of these Terms. We will defend and indemnify you against third-party
          claims that the service, used as intended, infringes their intellectual
          property rights.
        </p>
      </LegalSection>

      <LegalSection n={12} title="Termination">
        <p>
          You may stop using the service at any time. We may suspend or terminate
          access for material breach, non-payment, or use that risks harm to
          others. On termination you may export your Customer Content during the
          window described in the Privacy Policy, after which we delete it subject
          to legal retention obligations.
        </p>
      </LegalSection>

      <LegalSection n={13} title="Changes">
        <p>
          We may update these Terms. Material changes will be posted here and
          notified to account owners before they take effect; continued use after
          that date is acceptance.
        </p>
      </LegalSection>

      <LegalSection n={14} title="Governing law and disputes">
        <p>
          These Terms are governed by the laws of <Fill>state</Fill>, without
          regard to conflict-of-laws rules. Disputes will be resolved in the state
          or federal courts located in <Fill>county, state</Fill>, and each party
          consents to jurisdiction there. <Fill>Counsel: consider arbitration and class-action waiver language.</Fill>
        </p>
      </LegalSection>

      <LegalSection n={15} title="Contact">
        <p>
          Questions about these Terms: <Fill>legal contact email</Fill>.
        </p>
      </LegalSection>

      <p className="muted mt-10 text-xs">
        See also the{" "}
        <Link href="/legal/privacy" className="ulink">
          Privacy Policy
        </Link>
        .
      </p>
    </article>
  );
}
