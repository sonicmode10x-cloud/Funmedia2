import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Music2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { CLASS_X_PROPOSAL } from '../data/classXProposal';
import { SITE_CONFIG } from '../data/site';
import { downloadClassXProposalPdf } from '../utils/classXProposalPdf';
import { getWhatsAppUrl } from '../utils/whatsapp';

export function ClassXProposalPage() {
  const [copied, setCopied] = useState(false);
  const [pdfSaved, setPdfSaved] = useState(false);

  function handleDownloadPdf() {
    downloadClassXProposalPdf();
    setPdfSaved(true);
    window.setTimeout(() => setPdfSaved(false), 3000);
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(CLASS_X_PROPOSAL.shareSummaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CLASS_X_PROPOSAL.shareSummaryText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  function handlePrint() {
    window.print();
  }

  const whatsappUrl = getWhatsAppUrl(
    `Hello Funmedia, I reviewed the Class X Presentation × Zupee Nepal proposal (${CLASS_X_PROPOSAL.referenceId}) and would like to share our artist list.`,
  );

  return (
    <div className="bg-[#F7F6FB] text-[#110D24]">
      <SEOHead
        title="Class X Presentation Proposal | Zupee Nepal Campaign"
        description="Simple artist collaboration proposal for Class X Presentation music studio for the Zupee Nepal influencer campaign."
        canonicalPath="/proposal/class-x"
        noindex
      />

      {/* Top Action Bar (Hidden when printing) */}
      <div className="border-b border-[#110D24]/10 bg-white pt-24 pb-3 sm:pt-28 print:hidden">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to="/crm-admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4C2BBF] hover:text-[#110D24]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to CRM</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#4C2BBF]/30 bg-[#EDE9FE]/50 px-3.5 py-2 text-xs font-bold text-[#4C2BBF] transition-colors hover:bg-[#4C2BBF] hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Summary Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Short Message</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#110D24] px-4 py-2 text-xs font-bold text-[#F5C400] transition-colors hover:bg-[#4C2BBF] hover:text-white"
            >
              {pdfSaved ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>PDF Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#110D24]/15 bg-white px-3.5 py-2 text-xs font-bold text-[#110D24] transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Proposal Document Container */}
      <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:px-0 print:py-0">
        <div className="overflow-hidden rounded-2xl border border-[#110D24]/12 bg-white shadow-sm print:rounded-none print:border-0 print:shadow-none">
          {/* Header / Cover */}
          <header className="bg-[#110D24] px-6 py-10 text-white sm:px-10 sm:py-12">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
              <div className="flex items-center gap-3">
                <img
                  src={SITE_CONFIG.logoUrl}
                  alt="Funmedia Nepal"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="h-11 w-auto object-contain select-none sm:h-12"
                />
                <div className="border-l border-white/20 pl-3">
                  <div className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#F5C400] uppercase">
                    Proposal For
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    {CLASS_X_PROPOSAL.partnerName}
                  </div>
                </div>
              </div>

              <div className="text-left text-xs text-white/70 sm:text-right">
                <div className="font-mono font-bold text-[#F5C400]">
                  REF: {CLASS_X_PROPOSAL.referenceId}
                </div>
                <div className="mt-0.5">{CLASS_X_PROPOSAL.partnerType}</div>
              </div>
            </div>

            <div className="mt-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F5C400]/15 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#F5C400] uppercase">
                <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {CLASS_X_PROPOSAL.partnerName} × {CLASS_X_PROPOSAL.campaignBrand}
                </span>
              </div>

              <h1 className="font-display mt-4 text-3xl leading-[1.1] font-extrabold tracking-tight text-white sm:text-4xl">
                {CLASS_X_PROPOSAL.headline}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
                {CLASS_X_PROPOSAL.summary}
              </p>

              <div className="mt-5">
                <a
                  href={CLASS_X_PROPOSAL.brandInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C400] underline-offset-4 hover:underline"
                >
                  <span>See {CLASS_X_PROPOSAL.campaignBrand} on Instagram</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* 4 Key Highlights */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {CLASS_X_PROPOSAL.keyHighlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/15 bg-white/6 px-4 py-3"
                >
                  <div className="text-[10px] font-bold tracking-[0.12em] text-white/60 uppercase">
                    {item.label}
                  </div>
                  <div className="mt-1 text-sm font-extrabold text-[#F5C400]">{item.value}</div>
                </div>
              ))}
            </div>
          </header>

          {/* Body Content */}
          <div className="space-y-10 px-6 py-8 sm:px-10 sm:py-10">
            {/* 01. How It Works */}
            <section>
              <div className="text-[11px] font-bold tracking-[0.16em] text-[#4C2BBF] uppercase">
                01 · How It Works
              </div>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-[#110D24]">
                4 Simple Steps
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {CLASS_X_PROPOSAL.howItWorks.map((step) => (
                  <div
                    key={step.number}
                    className="rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-5"
                  >
                    <div className="font-mono text-xs font-extrabold text-[#4C2BBF]">
                      STEP {step.number}
                    </div>
                    <h3 className="mt-1 text-base font-extrabold text-[#110D24]">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#524F62]">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 02. What Each Artist Needs to Do */}
            <section className="border-t border-[#110D24]/10 pt-8">
              <div className="text-[11px] font-bold tracking-[0.16em] text-[#4C2BBF] uppercase">
                02 · Artist Guidelines
              </div>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-[#110D24]">
                What Each Artist Needs to Do
              </h2>
              <p className="mt-1 text-sm text-[#524F62]">
                Super easy—post your regular video in your own style and collaborate with @zupeenepal on Instagram.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {CLASS_X_PROPOSAL.artistChecklist.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-[#110D24]/10 bg-white p-4"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-[#110D24]">{item.title}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#524F62]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 03. Who Does What */}
            <section className="border-t border-[#110D24]/10 pt-8">
              <div className="text-[11px] font-bold tracking-[0.16em] text-[#4C2BBF] uppercase">
                03 · Roles
              </div>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-[#110D24]">
                Who Does What
              </h2>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="rounded-xl border border-[#4C2BBF]/25 bg-[#F7F6FB] p-5">
                  <h3 className="text-sm font-extrabold tracking-wide text-[#4C2BBF] uppercase">
                    Class X Presentation Provides
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#110D24]">
                    {CLASS_X_PROPOSAL.classXProvides.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4C2BBF]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#110D24]/15 bg-[#110D24] p-5 text-white">
                  <h3 className="text-sm font-extrabold tracking-wide text-[#F5C400] uppercase">
                    Funmedia Nepal Provides
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm text-white/90">
                    {CLASS_X_PROPOSAL.weProvide.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5C400]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* 04. Reference Rate Guide */}
            <section className="border-t border-[#110D24]/10 pt-8">
              <div className="text-[11px] font-bold tracking-[0.16em] text-[#4C2BBF] uppercase">
                04 · Pricing &amp; Payment
              </div>
              <h2 className="font-display mt-1 text-2xl font-extrabold text-[#110D24]">
                Rate Guide (Open for Studio Package)
              </h2>
              <p className="mt-1 text-sm text-[#524F62]">
                These are typical campaign rates. Send us each artist&apos;s rate—or one combined
                package rate for all artists from your studio.
              </p>

              <div className="mt-5 overflow-x-auto rounded-xl border border-[#110D24]/12">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-[#110D24] text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
                    <tr>
                      <th className="px-4 py-3">Artist Tier</th>
                      <th className="px-4 py-3">Followers</th>
                      <th className="px-4 py-3">Typical Rate (Per Artist)</th>
                      <th className="px-4 py-3">Best Fit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#110D24]/8 bg-white">
                    {CLASS_X_PROPOSAL.rateGuide.map((row) => (
                      <tr key={row.tier}>
                        <td className="px-4 py-3 font-bold text-[#4C2BBF]">{row.tier}</td>
                        <td className="px-4 py-3 font-mono text-xs text-[#110D24] tabular-nums">
                          {row.followers}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-[#110D24] tabular-nums">
                          {row.typicalRange}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#524F62]">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 rounded-xl border border-[#15803D]/25 bg-[#F0FDF4] px-4 py-3 text-sm text-[#14532D]">
                <strong>Payment Terms:</strong> 100% payment after completion, once the agreed
                video is live and the link is verified.
              </div>
            </section>

            {/* 05. Why Partner + Simple Terms */}
            <section className="grid gap-6 border-t border-[#110D24]/10 pt-8 md:grid-cols-2">
              <div>
                <div className="text-[11px] font-bold tracking-[0.16em] text-[#4C2BBF] uppercase">
                  05 · Why It Works
                </div>
                <h2 className="font-display mt-1 text-xl font-extrabold text-[#110D24]">
                  Easy Win for the Studio
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#524F62]">
                  {CLASS_X_PROPOSAL.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-[11px] font-bold tracking-[0.16em] text-[#4C2BBF] uppercase">
                  06 · Simple Terms
                </div>
                <h2 className="font-display mt-1 text-xl font-extrabold text-[#110D24]">
                  Clear &amp; Fair Agreement
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#524F62]">
                  {CLASS_X_PROPOSAL.simpleTerms.map((term) => (
                    <li key={term} className="flex items-start gap-2.5">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#4C2BBF]"
                        aria-hidden="true"
                      />
                      <span>{term}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Next Step / Contact */}
            <section className="rounded-2xl bg-[#110D24] px-6 py-7 text-white sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div>
                  <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F5C400] uppercase">
                    Next Step
                  </div>
                  <h2 className="font-display mt-1 text-2xl font-extrabold text-white">
                    Ready to Start? Send Us Your Artist List
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-white/75">
                    Share your interested artists, their profile links, and your best rates. We will
                    confirm the final list and send the official Zupee Nepal lower-third file right
                    away.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#F5C400]" aria-hidden="true" />
                      <span>{CLASS_X_PROPOSAL.agencyAddress}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#F5C400]" aria-hidden="true" />
                      <span>{SITE_CONFIG.email}</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 print:hidden">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F5C400] px-5 py-2.5 text-xs font-bold tracking-wider text-[#110D24] uppercase transition-colors hover:bg-white"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Reply on WhatsApp</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
