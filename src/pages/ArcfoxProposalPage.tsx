import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Download,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { SEOHead } from '../components/SEOHead';
import { ARCFOX_PROPOSAL } from '../data/arcfoxProposal';
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { trackEvent } from '../utils/analytics';
import {
  ARCFOX_PROPOSAL_TOTAL_PAGES,
  downloadArcfoxProposalPdf,
} from '../utils/arcfoxProposalPdf';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import { getWhatsAppUrl } from '../utils/whatsapp';

export function ArcfoxProposalPage() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);

  async function handleDownloadPdf() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress({ loaded: 0, total: GALLERY_IMAGES.length });

    try {
      await downloadArcfoxProposalPdf((loaded, total) => {
        setProgress({ loaded, total });
      });
      trackEvent('arcfox_proposal_pdf_download', {
        client: 'ARCFOX Nepal',
        pages: ARCFOX_PROPOSAL_TOTAL_PAGES,
        photos: GALLERY_IMAGES.length,
      });
      setDownloadState('downloaded');
      setProgress(null);
      window.setTimeout(() => {
        setDownloadState('idle');
      }, 4000);
    } catch {
      setDownloadState('idle');
      setProgress(null);
    }
  }

  function handlePrint() {
    trackEvent('arcfox_proposal_print', { client: 'ARCFOX Nepal' });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Admin Proposals', path: '/admin' },
    { label: 'ARCFOX Nepal', path: '/admin/proposals/arcfox' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Digital Marketing & Brand Growth Proposal — ARCFOX Nepal',
    description:
      'Digital marketing, automotive content production, and owned-media exposure proposal prepared by Funmedia for ARCFOX Nepal, combined with the Funmedia agency brochure.',
    url: getCanonicalUrl('/admin/proposals/arcfox'),
  };

  const whatsappShareUrl = getWhatsAppUrl(
    `Hello Funmedia, I reviewed the Digital Marketing & Brand Growth Proposal (${ARCFOX_PROPOSAL.referenceId}) for ARCFOX Nepal and would like to discuss next steps.`,
  );

  return (
    <>
      <SEOHead
        title="Digital Marketing & Brand Growth Proposal | ARCFOX Nepal × Funmedia"
        description="Integrated digital marketing, video production, and owned media proposal prepared by Funmedia for ARCFOX Nepal, combined with the complete Funmedia company brochure."
        keywords="ARCFOX Nepal Digital Marketing Proposal, EV Marketing Agency Nepal, Automotive Video Production Nepal, Funmedia Brochure"
        canonicalPath="/admin/proposals/arcfox"
        noindex
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* COVER / HERO SECTION */}
      <section className="bg-[#090909] pt-10 pb-16 text-white sm:pt-12 lg:pt-14 lg:pb-20 print:bg-[#090909] print:pt-10 print:pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <Breadcrumbs items={breadcrumbs} variant="dark" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-b border-white/12 pb-8">
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Funmedia Marketing Agency"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-14 w-auto select-none object-contain sm:h-16"
            />
            <div className="text-left text-xs text-white/65 sm:text-right">
              <div className="font-mono font-semibold text-white tabular-nums">
                REF: {ARCFOX_PROPOSAL.referenceId}
              </div>
              <div className="mt-1">
                Prepared by {ARCFOX_PROPOSAL.preparedBy} · Proposal + Agency Brochure
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
              Prepared for {ARCFOX_PROPOSAL.clientName}
            </p>
            <h1 className="font-display mt-3 max-w-4xl text-4xl leading-[0.98] font-extrabold tracking-tight text-white uppercase [text-wrap:balance] sm:text-5xl lg:text-6xl">
              {ARCFOX_PROPOSAL.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
              <span>Prepared by {ARCFOX_PROPOSAL.preparedBy}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-white">{ARCFOX_PROPOSAL.clientName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#FF4F17] tabular-nums">
                {ARCFOX_PROPOSAL.investment.retainerHeadline}
              </span>
            </div>

            <div className="mt-8 border-t border-white/12 pt-6">
              <p className="max-w-3xl text-base leading-relaxed text-white/80">
                {ARCFOX_PROPOSAL.subtitle}
              </p>
            </div>

            {/* Action Controls */}
            <div className="mt-8 flex flex-wrap items-center gap-4 print:hidden">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadState === 'downloading'}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#FF4F17] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e54310] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17] disabled:opacity-75"
              >
                {downloadState === 'downloaded' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Proposal &amp; Brochure Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      {downloadState === 'downloading' && progress
                        ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                        : 'Download Full Proposal + Brochure (PDF)'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#FF4F17] hover:text-[#FF4F17]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print View</span>
              </button>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'arcfox_proposal_hero' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/80 whitespace-nowrap shrink-0 transition-colors hover:text-[#FF4F17]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>Discuss on WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
              </a>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/55 print:hidden">
              <span className="tabular-nums">{ARCFOX_PROPOSAL_TOTAL_PAGES} Pages (A4 PDF)</span>
              <span aria-hidden="true">·</span>
              <span>Full ARCFOX Proposal (Sections 1–13)</span>
              <span aria-hidden="true">·</span>
              <span>Embedded Funmedia Company Brochure</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">All {GALLERY_IMAGES.length} Work Photos</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PART I: ARCFOX NEPAL PROPOSAL (SECTIONS 1–13)                         */}
      {/* ===================================================================== */}
      <article className="bg-white text-[#090909]">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          {/* 1. INTRODUCTION */}
          <Reveal>
            <section aria-labelledby="sec-intro" className="border-b border-black/10 pb-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 01
              </p>
              <h2
                id="sec-intro"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                1. Introduction
              </h2>
              <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3F3F46]">
                {ARCFOX_PROPOSAL.introduction.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          </Reveal>

          {/* 2. MARKETING OBJECTIVES */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-objectives" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 02
              </p>
              <h2
                id="sec-objectives"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                2. Marketing Objectives
              </h2>
              <p className="mt-3 text-base text-[#52525B]">Our primary objectives are to:</p>

              <ol className="mt-6 grid gap-x-8 gap-y-0 border-t border-black/10 sm:grid-cols-2">
                {ARCFOX_PROPOSAL.objectives.map((objective, idx) => (
                  <li
                    key={objective}
                    className="flex items-baseline gap-3.5 border-b border-black/10 py-4 text-sm leading-relaxed text-[#090909]"
                  >
                    <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{objective}</span>
                  </li>
                ))}
              </ol>
            </section>
          </Reveal>

          {/* 3. PROPOSED MARKETING STRATEGY */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-strategy" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 03
              </p>
              <h2
                id="sec-strategy"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                3. Proposed Marketing Strategy
              </h2>

              <div className="mt-8 space-y-6">
                {ARCFOX_PROPOSAL.strategyGroups.map((group) => (
                  <div
                    key={group.code}
                    className="rounded-2xl border border-black/10 bg-[#FAFAFB] p-6 sm:p-7"
                  >
                    <div className="flex items-baseline gap-3 border-b border-black/8 pb-3">
                      <span className="font-mono text-sm font-bold text-[#FF4F17]">
                        {group.code}.
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-[#090909] sm:text-xl">
                        {group.title}
                      </h3>
                    </div>
                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#52525B]">
                      {group.intro}
                    </p>
                    <ul className="mt-5 grid gap-x-8 gap-y-2.5 text-sm leading-relaxed text-[#3F3F46] sm:grid-cols-2">
                      {group.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FF4F17]"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          {/* 4. MONTHLY CONTENT DELIVERABLES */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-deliverables" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 04
              </p>
              <h2
                id="sec-deliverables"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                4. Monthly Content Deliverables
              </h2>
              <p className="mt-3 text-base text-[#52525B]">
                The proposed monthly content package will include:
              </p>

              <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#090909] text-xs font-bold tracking-wider text-white uppercase">
                      <th className="px-5 py-4">Deliverables</th>
                      <th className="px-5 py-4 text-right text-[#FF4F17]">Monthly Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8 bg-white text-sm">
                    {ARCFOX_PROPOSAL.monthlyDeliverables.map((row) => {
                      const isNumeric = /^\d+$/.test(row.quantity);
                      return (
                        <tr key={row.deliverable} className="hover:bg-[#FAFAFB]">
                          <td className="px-5 py-3.5 font-medium text-[#090909]">
                            {row.deliverable}
                          </td>
                          <td
                            className={`px-5 py-3.5 text-right font-mono font-bold tabular-nums ${
                              isNumeric ? 'text-[#FF4F17]' : 'text-[#52525B]'
                            }`}
                          >
                            {row.quantity}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#52525B]">
                {ARCFOX_PROPOSAL.deliverablesNote}
              </p>
            </section>
          </Reveal>

          {/* 5. CONTENT DIRECTION */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-pillars" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 05
              </p>
              <h2
                id="sec-pillars"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                5. Content Direction
              </h2>
              <p className="mt-3 text-base text-[#52525B]">
                We propose five major content pillars for ARCFOX Nepal.
              </p>

              <div className="mt-6 divide-y divide-black/10 border-y border-black/10">
                {ARCFOX_PROPOSAL.contentPillars.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="grid gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                  >
                    <div className="flex items-baseline gap-3 sm:col-span-4">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {pillar.number}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#090909]">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#3F3F46] sm:col-span-8">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          {/* 6. ADDITIONAL BRAND EXPOSURE & MEDIA PARTNERSHIP ADVANTAGE */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-media" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 06
              </p>
              <h2
                id="sec-media"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                6. Additional Brand Exposure &amp; Media Partnership Advantage
              </h2>

              <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3F3F46]">
                {ARCFOX_PROPOSAL.mediaPartnership.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              {/* Owned Platforms Spotlight */}
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {ARCFOX_PROPOSAL.mediaPartnership.platforms.map((platform) => (
                  <div key={platform.name} className="rounded-2xl bg-[#090909] p-6 text-white">
                    <div className="text-[11px] font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                      Funmedia Owned Platform
                    </div>
                    <h3 className="font-display mt-1.5 text-xl font-extrabold text-white">
                      {platform.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">{platform.role}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <h3 className="font-display text-base font-extrabold tracking-tight text-[#090909] uppercase">
                  Potential Promotional Benefits
                </h3>
                <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-sm leading-relaxed text-[#3F3F46] sm:grid-cols-2">
                  {ARCFOX_PROPOSAL.mediaPartnership.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FF4F17]"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-xl border border-black/10 bg-[#FAFAFB] p-5 text-xs leading-relaxed text-[#52525B] sm:text-sm">
                <p>{ARCFOX_PROPOSAL.mediaPartnership.termsNote}</p>
                <p className="mt-2 font-medium text-[#090909]">
                  {ARCFOX_PROPOSAL.mediaPartnership.closingNote}
                </p>
              </div>
            </section>
          </Reveal>

          {/* 7. OPTIONAL ADD-ON SERVICES */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-addons" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 07
              </p>
              <h2
                id="sec-addons"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                7. Optional Add-On Services
              </h2>
              <p className="mt-3 max-w-3xl text-base text-[#52525B]">
                The following services can be incorporated into ARCFOX&apos;s marketing strategy depending on campaign requirements and business objectives.
              </p>

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {ARCFOX_PROPOSAL.addOnServices.map((addon) => (
                  <div
                    key={addon.code}
                    className="flex flex-col justify-between rounded-2xl border border-black/10 bg-[#FAFAFB] p-6"
                  >
                    <div>
                      <div className="flex items-baseline gap-3 border-b border-black/8 pb-3">
                        <span className="font-mono text-sm font-bold text-[#FF4F17]">
                          {addon.code}.
                        </span>
                        <h3 className="font-display text-lg font-extrabold text-[#090909]">
                          {addon.title}
                        </h3>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#52525B]">{addon.intro}</p>
                      <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#3F3F46]">
                        {addon.items.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FF4F17]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 border-t border-black/10 pt-4 text-xs leading-relaxed">
                      <p className="font-semibold text-[#090909]">
                        <span className="text-[#FF4F17]">Pricing:</span> {addon.pricing}
                      </p>
                      {addon.note && (
                        <p className="mt-2 text-[#52525B] italic">{addon.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          {/* 8. MONTHLY INVESTMENT */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-investment" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 08
              </p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="sec-investment"
                  className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
                >
                  8. Monthly Investment
                </h2>
                <span className="text-xs font-medium text-[#52525B]">
                  {ARCFOX_PROPOSAL.investment.packageTitle}
                </span>
              </div>

              <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#090909] text-xs font-bold tracking-wider text-white uppercase">
                      <th className="px-5 py-4">Particulars</th>
                      <th className="px-5 py-4 text-right text-[#FF4F17]">Investment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8 bg-white text-sm">
                    {ARCFOX_PROPOSAL.investment.rows.map((row) => (
                      <tr
                        key={row.particular}
                        className={row.isTotal ? 'bg-[#090909] text-white' : 'hover:bg-[#FAFAFB]'}
                      >
                        <td
                          className={`px-5 py-4 ${
                            row.isTotal ? 'font-display text-base font-extrabold text-white' : 'font-medium text-[#090909]'
                          }`}
                        >
                          {row.particular}
                        </td>
                        <td
                          className={`px-5 py-4 text-right font-mono font-bold tabular-nums ${
                            row.isTotal ? 'text-base text-[#FF4F17]' : 'text-[#52525B]'
                          }`}
                        >
                          {row.investment}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 rounded-2xl border border-[#FF4F17]/30 bg-[#FAFAFB] p-6">
                <p className="font-display text-lg font-extrabold text-[#090909] tabular-nums sm:text-xl">
                  {ARCFOX_PROPOSAL.investment.retainerHeadline}
                </p>
                <div className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-[#52525B]">
                  {ARCFOX_PROPOSAL.investment.notes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </div>
              </div>
            </section>
          </Reveal>

          {/* 9. COMMERCIAL & VEHICLE PURCHASE ARRANGEMENT (POKHARA BRANCH) */}
          <Reveal delay={0.04}>
            <section
              aria-labelledby="sec-vehicle-arrangement"
              className="border-b border-black/10 py-12"
            >
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 09
              </p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="sec-vehicle-arrangement"
                  className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
                >
                  9. {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.title}
                </h2>
              </div>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3F46]">
                {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.intro}
              </p>

              <div className="mt-6 overflow-x-auto rounded-2xl border border-black/10">
                <table className="w-full min-w-[540px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#090909] text-xs font-bold tracking-wider text-white uppercase">
                      <th className="px-5 py-4">
                        {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.columns.component}
                      </th>
                      <th className="px-5 py-4 text-right text-[#FF4F17]">
                        {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.columns.lv2}
                      </th>
                      <th className="px-5 py-4 text-right text-[#FF4F17]">
                        {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.columns.lv3}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8 bg-white text-sm">
                    {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.rows.map((row) => (
                      <tr
                        key={row.component}
                        className={
                          row.isTotal
                            ? 'bg-[#090909] text-white'
                            : row.isDiscount
                              ? 'bg-[#FFF7F4]'
                              : 'hover:bg-[#FAFAFB]'
                        }
                      >
                        <td
                          className={`px-5 py-4 ${
                            row.isTotal
                              ? 'font-display text-base font-extrabold text-white'
                              : row.isDiscount
                                ? 'font-semibold text-[#090909]'
                                : 'font-medium text-[#090909]'
                          }`}
                        >
                          {row.component}
                        </td>
                        <td
                          className={`px-5 py-4 text-right font-mono font-bold tabular-nums ${
                            row.isTotal
                              ? 'text-base text-[#FF4F17]'
                              : row.isDiscount
                                ? 'text-[#FF4F17]'
                                : 'text-[#3F3F46]'
                          }`}
                        >
                          {row.lv2}
                        </td>
                        <td
                          className={`px-5 py-4 text-right font-mono font-bold tabular-nums ${
                            row.isTotal
                              ? 'text-base text-[#FF4F17]'
                              : row.isDiscount
                                ? 'text-[#FF4F17]'
                                : 'text-[#3F3F46]'
                          }`}
                        >
                          {row.lv3}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 rounded-2xl border border-[#FF4F17]/30 bg-[#FAFAFB] p-6">
                <p className="font-display text-lg font-extrabold text-[#090909] tabular-nums sm:text-xl">
                  {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.partnerBenefitHeadline}
                </p>
                <div className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-[#52525B]">
                  {ARCFOX_PROPOSAL.vehiclePurchaseArrangement.notes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </div>
              </div>
            </section>
          </Reveal>

          {/* 10. COMPLIMENTARY WEBSITE DEVELOPMENT */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-website" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 10
              </p>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="sec-website"
                  className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
                >
                  10. {ARCFOX_PROPOSAL.complimentaryWebsite.title}
                </h2>
                <span className="font-mono text-xs font-bold text-[#FF4F17] uppercase">
                  {ARCFOX_PROPOSAL.complimentaryWebsite.investmentHeadline}
                </span>
              </div>

              <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-[#3F3F46]">
                {ARCFOX_PROPOSAL.complimentaryWebsite.intro.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-7">
                <h3 className="font-display text-base font-extrabold tracking-tight text-[#090909] uppercase">
                  Proposed Website Features
                </h3>
                <ul className="mt-4 grid gap-x-8 gap-y-0 border-t border-black/10 sm:grid-cols-2">
                  {ARCFOX_PROPOSAL.complimentaryWebsite.features.map((feature, idx) => (
                    <li
                      key={feature}
                      className="flex items-baseline gap-3.5 border-b border-black/10 py-3.5 text-sm leading-relaxed text-[#090909]"
                    >
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 rounded-2xl border border-[#FF4F17]/30 bg-[#FAFAFB] p-6">
                <p className="font-display text-lg font-extrabold text-[#090909] sm:text-xl">
                  {ARCFOX_PROPOSAL.complimentaryWebsite.investmentHeadline}
                </p>
                <div className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-[#52525B]">
                  {ARCFOX_PROPOSAL.complimentaryWebsite.notes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </div>
              </div>
            </section>
          </Reveal>

          {/* 11. EXPECTED OUTCOMES */}
          <Reveal delay={0.04}>
            <section aria-labelledby="sec-outcomes" className="border-b border-black/10 py-12">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part I · Section 11
              </p>
              <h2
                id="sec-outcomes"
                className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl"
              >
                11. Expected Outcomes
              </h2>
              <p className="mt-3 text-base text-[#52525B]">
                Through consistent marketing execution, Funmedia aims to help ARCFOX Nepal achieve:
              </p>

              <ol className="mt-6 grid gap-x-8 gap-y-0 border-t border-black/10 sm:grid-cols-2">
                {ARCFOX_PROPOSAL.expectedOutcomes.map((outcome, idx) => (
                  <li
                    key={outcome}
                    className="flex items-baseline gap-3.5 border-b border-black/10 py-4 text-sm leading-relaxed text-[#090909]"
                  >
                    <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{outcome}</span>
                  </li>
                ))}
              </ol>
            </section>
          </Reveal>

          {/* 12. WHY FUNMEDIA & 13. CLOSING */}
          <Reveal delay={0.04}>
            <section className="grid gap-10 border-b border-black/10 py-12 md:grid-cols-2">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                  Part I · Section 12
                </p>
                <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                  12. Why Funmedia?
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
                  {ARCFOX_PROPOSAL.whyFunmedia.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                  Part I · Section 13
                </p>
                <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                  13. Closing
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#3F3F46] sm:text-base">
                  {ARCFOX_PROPOSAL.closingParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </section>
          </Reveal>

          {/* Signature Block */}
          <Reveal delay={0.04}>
            <div className="mt-10 rounded-2xl bg-[#090909] p-7 text-white sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-display text-lg font-extrabold tracking-wide text-[#FF4F17] uppercase">
                    {ARCFOX_PROPOSAL.preparedBy}
                  </div>
                  <p className="mt-1 text-sm text-white/80 italic">
                    {ARCFOX_PROPOSAL.signatureMotto}
                  </p>
                </div>
                <div className="text-xs text-white/75 sm:text-right">
                  <div>
                    Website:{' '}
                    <a
                      href={ARCFOX_PROPOSAL.signatureWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-white hover:text-[#FF4F17]"
                    >
                      {ARCFOX_PROPOSAL.signatureWebsite}
                    </a>
                  </div>
                  <div className="mt-1">
                    WhatsApp: {SITE_CONFIG.whatsappDisplay} · {SITE_CONFIG.email}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </article>

      {/* ===================================================================== */}
      {/* PART II: COMBINED FUNMEDIA COMPANY BROCHURE                           */}
      {/* ===================================================================== */}
      <section
        id="included-brochure"
        aria-labelledby="brochure-appendix-heading"
        className="border-t border-white/10 bg-[#090909] py-16 text-white sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/12 pb-8">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                  Part II · Combined Agency Brochure
                </p>
                <h2
                  id="brochure-appendix-heading"
                  className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-4xl"
                >
                  Funmedia Company Brochure
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                  Full agency capabilities, five-step delivery methodology, selected Nepal client collaborations, and all {GALLERY_IMAGES.length} photographs of our works—bundled directly in the downloadable ARCFOX proposal PDF.
                </p>
              </div>
              <img
                src={SITE_CONFIG.logoUrl}
                alt="Funmedia Marketing Agency"
                loading="lazy"
                draggable={false}
                referrerPolicy="no-referrer"
                className="h-12 w-auto select-none object-contain"
              />
            </div>
          </Reveal>

          {/* Agency Strengths + 5-Step Process */}
          <Reveal delay={0.05}>
            <div className="mt-12 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                  01. Agency Strengths
                </h3>
                <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
                  {WHY_FUNMEDIA_STRENGTHS.map((item) => (
                    <div key={item.number} className="py-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                          {item.number}
                        </span>
                        <h4 className="font-display text-base font-bold text-white">
                          {item.title}
                        </h4>
                      </div>
                      <p className="mt-1.5 pl-7 text-xs leading-relaxed text-white/70 sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                  02. Five-Step Process
                </h3>
                <div className="mt-4 space-y-3">
                  {PROCESS_STEPS.map((step) => (
                    <div
                      key={step.number}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                          {step.number}
                        </span>
                        <span className="font-display text-sm font-bold text-white">
                          {step.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-white/65">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          {/* All 12 Core Capabilities */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                    03. Full-Service Capabilities
                  </h3>
                  <p className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
                    12 Core Services Under One Roof
                  </p>
                </div>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 hover:text-[#FF4F17] print:hidden"
                >
                  <span>Explore service pages</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                {SERVICES.slice(0, 12).map((service) => (
                  <div key={service.slug} className="border-t border-white/12 pt-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {service.number}
                      </span>
                      <h4 className="font-display text-base font-bold text-white">
                        {service.title}
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">
                      {service.shortDescription}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Visual Portfolio — All 36 Photos of Our Works */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                    04. Visual Portfolio
                  </h3>
                  <p className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
                    Our Works Gallery
                  </p>
                </div>
                <span className="text-xs text-white/60 tabular-nums">
                  All {GALLERY_IMAGES.length} Photos Included in Proposal PDF
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 sm:gap-3">
                {GALLERY_IMAGES.map((photo) => (
                  <div
                    key={photo.src}
                    className="aspect-square overflow-hidden rounded-lg bg-white/5"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="pointer-events-none block h-full w-full select-none object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Featured Clients & Offices */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                05. Selected Collaborations &amp; Offices
              </h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PROJECTS.slice(0, 6).map((project) => (
                  <div
                    key={project.slug}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="text-[11px] font-semibold text-[#FF4F17]">
                      {project.category} · {project.industry}
                    </div>
                    <h4 className="font-display mt-1 text-base font-bold text-white">
                      {project.clientName}
                    </h4>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/65">
                      {project.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Offices & Bottom Download Action */}
              <div className="mt-10 grid gap-6 rounded-2xl border border-white/12 bg-[#121214] p-6 sm:grid-cols-2 sm:p-8">
                <div className="space-y-3">
                  <div className="text-xs font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                    Direct Contact &amp; Offices
                  </div>
                  <div className="space-y-2 text-sm text-white/85">
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 font-semibold text-white hover:text-[#FF4F17]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                      <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                    </a>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="flex items-center gap-2 text-white/80 hover:text-[#FF4F17]"
                    >
                      <Mail className="h-4 w-4 text-[#FF4F17]" aria-hidden="true" />
                      <span>{SITE_CONFIG.email}</span>
                    </a>
                    <div className="flex items-start gap-2 pt-1 text-xs text-white/70">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4F17]" aria-hidden="true" />
                      <div className="space-y-0.5">
                        {SITE_CONFIG.offices.map((office) => (
                          <div key={office.city}>
                            <strong className="text-white">{office.city}:</strong> {office.address}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 sm:items-end sm:text-right print:hidden">
                  <div>
                    <div className="font-display text-lg font-extrabold text-white">
                      Ready to Download or Present?
                    </div>
                    <p className="mt-1 text-xs text-white/65">
                      Exports all 13 ARCFOX proposal sections, the complete Funmedia brochure, and all {GALLERY_IMAGES.length} work photos in one {ARCFOX_PROPOSAL_TOTAL_PAGES}-page PDF.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloadState === 'downloading'}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#FF4F17] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap transition-colors hover:bg-[#e54310] disabled:opacity-75"
                  >
                    {downloadState === 'downloaded' ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>PDF Downloaded</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span className="tabular-nums">
                          {downloadState === 'downloading' && progress
                            ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                            : 'Download Full PDF'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
