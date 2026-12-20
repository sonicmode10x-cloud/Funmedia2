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
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { ZUPEE_PROPOSAL } from '../data/zupeeProposal';
import { trackEvent } from '../utils/analytics';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import { getWhatsAppUrl } from '../utils/whatsapp';
import {
  downloadZupeeProposalPdf,
  ZUPEE_PROPOSAL_TOTAL_PAGES,
} from '../utils/zupeeProposalPdf';

export function ZupeeProposalPage() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [selectedBudgetCode, setSelectedBudgetCode] = useState<string>('ALL');

  async function handleDownloadPdf() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress({ loaded: 0, total: GALLERY_IMAGES.length });

    try {
      await downloadZupeeProposalPdf((loaded, total) => {
        setProgress({ loaded, total });
      });
      trackEvent('zupee_proposal_pdf_download', {
        client: ZUPEE_PROPOSAL.clientName,
        pages: ZUPEE_PROPOSAL_TOTAL_PAGES,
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
    trackEvent('zupee_proposal_print', { client: ZUPEE_PROPOSAL.clientName });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Admin Proposals', path: '/admin' },
    { label: 'Zupee', path: '/admin/proposals/zupee' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Nationwide Carnival Activation Proposal — Zupee × Fun Media',
    description:
      'Nationwide carnival activation, assisted QR app registration, NPR 95,000 lucky draw, and itemized NPR 10,43,000 budget proposal prepared by Fun Media for Zupee.',
    url: getCanonicalUrl('/admin/proposals/zupee'),
  };

  const whatsappShareUrl = getWhatsAppUrl(
    `Hello Funmedia, I reviewed the Zupee Nationwide Carnival Activation Proposal (${ZUPEE_PROPOSAL.referenceId}) and would like to discuss execution details.`,
  );

  const visibleBudgetCategories =
    selectedBudgetCode === 'ALL'
      ? ZUPEE_PROPOSAL.budgetCategories
      : ZUPEE_PROPOSAL.budgetCategories.filter((cat) => cat.code === selectedBudgetCode);

  return (
    <>
      <SEOHead
        title="Nationwide Carnival Activation Proposal | Zupee × Fun Media"
        description="On-ground carnival activation booth, three-zone visitor engagement, NPR 95,000 lucky draw, and itemized NPR 10,43,000 campaign budget prepared by Fun Media for Zupee."
        keywords="Zupee Carnival Activation Proposal, Event Activation Agency Nepal, On-Ground App Acquisition Nepal, Funmedia"
        canonicalPath="/admin/proposals/zupee"
        noindex
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* COVER / HERO SECTION — ROYAL INDIGO & CARNIVAL GOLD */}
      <section className="bg-[#110D24] pt-10 pb-16 text-white sm:pt-12 lg:pt-14 lg:pb-20 print:bg-[#110D24] print:pt-10 print:pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <Breadcrumbs items={breadcrumbs} variant="dark" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-b border-white/15 pb-8">
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Fun Media Marketing Agency"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-14 w-auto select-none object-contain sm:h-16"
            />
            <div className="text-left text-xs text-white/70 sm:text-right">
              <div className="font-mono font-semibold text-[#F5C400] tabular-nums">
                REF: {ZUPEE_PROPOSAL.referenceId}
              </div>
              <div className="mt-1">
                Prepared by {ZUPEE_PROPOSAL.preparedBy} · Activation Proposal + Agency Brochure
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C400] uppercase">
              {ZUPEE_PROPOSAL.partnershipTitle}
            </p>
            <h1 className="font-display mt-3 max-w-4xl text-4xl leading-[0.98] font-extrabold tracking-tight text-white uppercase [text-wrap:balance] sm:text-5xl lg:text-6xl">
              {ZUPEE_PROPOSAL.brandName} — {ZUPEE_PROPOSAL.title}
            </h1>

            {/* Campaign Metadata Strip */}
            <div className="mt-7 grid gap-5 border-y border-white/15 py-6 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Prepared By
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {ZUPEE_PROPOSAL.preparedBy}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Campaign Duration
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                  {ZUPEE_PROPOSAL.campaignDuration}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Location
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {ZUPEE_PROPOSAL.campaignLocation}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Prize Pool
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                  {ZUPEE_PROPOSAL.prizePoolAmount}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Total Budget ({ZUPEE_PROPOSAL.currency})
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#F5C400] tabular-nums">
                  {ZUPEE_PROPOSAL.grandTotalAmount}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="max-w-3xl text-base leading-relaxed text-white/80">
                {ZUPEE_PROPOSAL.subtitle}
              </p>
            </div>

            {/* Action Controls */}
            <div className="mt-8 flex flex-wrap items-center gap-4 print:hidden">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadState === 'downloading'}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#F5C400] px-7 py-3 text-xs font-bold tracking-wider text-[#110D24] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#ffcf1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400] disabled:opacity-75"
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
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#F5C400] hover:text-[#F5C400]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print View</span>
              </button>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'zupee_proposal_hero' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/80 whitespace-nowrap shrink-0 transition-colors hover:text-[#F5C400]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>Discuss on WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-white/60 print:hidden">
              <span className="tabular-nums">{ZUPEE_PROPOSAL_TOTAL_PAGES} Pages (A4 PDF)</span>
              <span aria-hidden="true">·</span>
              <span>Complete Zupee Activation Proposal (Sections 01–09)</span>
              <span aria-hidden="true">·</span>
              <span>Itemized A–H NPR Budget</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">All {GALLERY_IMAGES.length} Work Photos</span>
            </div>

            {/* Quick-Jump Section Links */}
            <nav
              aria-label="Proposal sections"
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/12 pt-5 text-xs text-white/65 print:hidden"
            >
              <a href="#section-zones" className="transition-colors hover:text-[#F5C400]">
                03. Three Booth Zones
              </a>
              <a href="#section-execution" className="transition-colors hover:text-[#F5C400]">
                04. Execution
              </a>
              <a href="#section-prizes" className="transition-colors hover:text-[#F5C400]">
                05. Lucky Draw Prizes
              </a>
              <a href="#section-detailed-budget" className="transition-colors hover:text-[#F5C400]">
                06. Detailed Budget (A–H)
              </a>
              <a
                href="#section-budget-summary"
                className="font-semibold text-[#F5C400] transition-colors hover:text-white"
              >
                07. Budget Summary (NPR 10,43,000)
              </a>
              <a href="#section-reporting" className="transition-colors hover:text-[#F5C400]">
                08. Reporting
              </a>
              <a href="#part-brochure" className="transition-colors hover:text-[#F5C400]">
                Part II. Agency Brochure
              </a>
            </nav>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PART I: ZUPEE NATIONWIDE CARNIVAL ACTIVATION PROPOSAL (01–09)         */}
      {/* ===================================================================== */}
      <section className="bg-white py-16 text-[#110D24] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-[#110D24]/12 pb-6">
            <p className="text-xs font-bold tracking-[0.18em] text-[#4C2BBF] uppercase">
              Part I · Nationwide Carnival Activation Proposal
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#110D24] uppercase sm:text-4xl">
              {ZUPEE_PROPOSAL.partnershipTitle}
            </h2>
          </div>

          <div className="mt-12 space-y-14">
            {/* 01. CAMPAIGN OVERVIEW */}
            <Reveal>
              <article className="border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    01.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Campaign Overview
                  </h3>
                </div>
                <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3D3954]">
                  {ZUPEE_PROPOSAL.overview.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 02. CAMPAIGN OBJECTIVES */}
            <Reveal>
              <article className="border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    02.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Campaign Objectives
                  </h3>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {ZUPEE_PROPOSAL.objectives.map((objective, idx) => (
                    <div
                      key={objective}
                      className="rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-5"
                    >
                      <div className="font-mono text-xs font-bold text-[#4C2BBF] tabular-nums">
                        0{idx + 1}
                      </div>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-[#110D24]">
                        {objective}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 03. ACTIVATION CONCEPT */}
            <Reveal>
              <article id="section-zones" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    03.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Activation Concept
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#524F62]">
                  {ZUPEE_PROPOSAL.activationConceptIntro}
                </p>

                <div className="mt-6 grid gap-5 lg:grid-cols-3">
                  {ZUPEE_PROPOSAL.zones.map((zone, idx) => {
                    const isLuckyDraw = idx === 2;
                    return (
                      <div
                        key={zone.code}
                        className={`rounded-2xl border p-6 ${
                          isLuckyDraw
                            ? 'border-[#F5C400]/50 bg-[#110D24] text-white'
                            : 'border-[#110D24]/10 bg-[#F7F6FB] text-[#110D24]'
                        }`}
                      >
                        <div
                          className={`font-mono text-xs font-bold tracking-wider uppercase ${
                            isLuckyDraw ? 'text-[#F5C400]' : 'text-[#4C2BBF]'
                          }`}
                        >
                          Zone {zone.code}
                        </div>
                        <h4 className="font-display mt-1.5 text-xl font-extrabold">
                          {zone.title}
                        </h4>
                        <ul
                          className={`mt-4 space-y-2.5 text-sm ${
                            isLuckyDraw ? 'text-white/85' : 'text-[#3D3954]'
                          }`}
                        >
                          {zone.items.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <span
                                className={`mt-2 h-1.5 w-1.5 shrink-0 ${
                                  isLuckyDraw ? 'bg-[#F5C400]' : 'bg-[#4C2BBF]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </article>
            </Reveal>

            {/* 04. CAMPAIGN EXECUTION */}
            <Reveal>
              <article id="section-execution" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    04.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Campaign Execution
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#524F62]">{ZUPEE_PROPOSAL.executionIntro}</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {ZUPEE_PROPOSAL.executionItems.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-4"
                    >
                      <span className="font-mono text-xs font-bold text-[#4C2BBF] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm font-medium text-[#110D24]">{item}</span>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 05. LUCKY DRAW PRIZES */}
            <Reveal>
              <article id="section-prizes" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    05.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Lucky Draw Prizes
                  </h3>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#110D24]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#110D24] text-xs font-bold tracking-wider text-[#F5C400] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Prize</th>
                        <th className="px-5 py-3.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#110D24]/10 bg-white">
                      {ZUPEE_PROPOSAL.prizes.map((row) => (
                        <tr
                          key={row.prize}
                          className={row.isTotal ? 'bg-[#110D24] text-white' : 'even:bg-[#F7F6FB]'}
                        >
                          <td
                            className={`px-5 py-4 ${
                              row.isTotal
                                ? 'font-display text-base font-extrabold uppercase'
                                : 'font-medium text-[#110D24]'
                            }`}
                          >
                            {row.prize}
                          </td>
                          <td
                            className={`px-5 py-4 text-right font-mono font-bold tabular-nums ${
                              row.isTotal ? 'text-lg text-[#F5C400]' : 'text-[#4C2BBF]'
                            }`}
                          >
                            {row.amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mt-5 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] px-5 py-4 text-sm leading-relaxed text-[#524F62]">
                  {ZUPEE_PROPOSAL.prizesNote}
                </p>
              </article>
            </Reveal>

            {/* 06. DETAILED CAMPAIGN BUDGET */}
            <Reveal>
              <article
                id="section-detailed-budget"
                className="scroll-mt-24 border-b border-[#110D24]/10 pb-12"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                      06.
                    </span>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                      Detailed Campaign Budget
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#524F62] tabular-nums">
                    8 Cost Centers (A–H) · Currency: NPR
                  </span>
                </div>

                {/* Interactive Category Filter Control */}
                <div
                  role="group"
                  aria-label="Filter budget categories"
                  className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F7F6FB] p-1.5 print:hidden"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedBudgetCode('ALL')}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      selectedBudgetCode === 'ALL'
                        ? 'bg-[#110D24] text-[#F5C400]'
                        : 'text-[#524F62] hover:text-[#110D24]'
                    }`}
                  >
                    All (A–H)
                  </button>
                  {ZUPEE_PROPOSAL.budgetCategories.map((cat) => (
                    <button
                      key={cat.code}
                      type="button"
                      onClick={() => setSelectedBudgetCode(cat.code)}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        selectedBudgetCode === cat.code
                          ? 'bg-[#110D24] text-[#F5C400]'
                          : 'text-[#524F62] hover:text-[#110D24]'
                      }`}
                    >
                      {cat.code}. {cat.title.split(' ')[0]}
                    </button>
                  ))}
                </div>

                <div className="mt-6 space-y-6">
                  {visibleBudgetCategories.map((cat) => (
                    <div
                      key={cat.code}
                      className="overflow-hidden rounded-2xl border border-[#110D24]/12 bg-white"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#110D24]/10 bg-[#110D24] px-5 py-3.5 text-white">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs font-bold text-[#F5C400]">
                            {cat.code}.
                          </span>
                          <h4 className="font-display text-base font-extrabold uppercase">
                            {cat.title}
                          </h4>
                        </div>
                        <span className="font-mono text-xs text-white/75 tabular-nums">
                          {cat.sharePercent.toFixed(1)}% of Total
                        </span>
                      </div>

                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#110D24]/10 bg-[#F7F6FB] text-xs font-bold tracking-wider text-[#524F62] uppercase">
                          <tr>
                            <th className="px-5 py-2.5">Particulars</th>
                            <th className="px-5 py-2.5 text-right">Cost</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#110D24]/8">
                          {cat.items.map((item) => (
                            <tr key={item.particulars} className="even:bg-[#FAFAFD]">
                              <td className="px-5 py-3 text-[#110D24]">{item.particulars}</td>
                              <td className="px-5 py-3 text-right font-mono text-[#3D3954] tabular-nums">
                                {item.cost}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-[#EFEBF9] font-bold">
                            <td className="px-5 py-3.5 text-[#110D24]">Subtotal</td>
                            <td className="px-5 py-3.5 text-right font-mono text-[#4C2BBF] tabular-nums">
                              {cat.subtotal}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 07. BUDGET SUMMARY */}
            <Reveal>
              <article
                id="section-budget-summary"
                className="scroll-mt-24 border-b border-[#110D24]/10 pb-12"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    07.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Budget Summary
                  </h3>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#110D24]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#110D24] text-xs font-bold tracking-wider text-[#F5C400] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Category</th>
                        <th className="hidden px-5 py-3.5 sm:table-cell">Allocation</th>
                        <th className="px-5 py-3.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#110D24]/10 bg-white">
                      {ZUPEE_PROPOSAL.budgetSummary.map((row) => (
                        <tr key={row.code} className="even:bg-[#F7F6FB]">
                          <td className="px-5 py-3.5 font-medium text-[#110D24]">
                            <span className="mr-2 font-mono text-xs font-bold text-[#4C2BBF]">
                              {row.code}.
                            </span>
                            {row.category}
                          </td>
                          <td className="hidden px-5 py-3.5 sm:table-cell">
                            <div className="flex items-center gap-3">
                              <div className="h-2 w-28 overflow-hidden rounded-full bg-[#110D24]/10">
                                <div
                                  className="h-full rounded-full bg-[#4C2BBF]"
                                  style={{ width: `${Math.min(100, row.sharePercent * 2.5)}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs text-[#524F62] tabular-nums">
                                {row.sharePercent.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#110D24] tabular-nums">
                            {row.amount}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#110D24] text-white">
                        <td
                          colSpan={2}
                          className="px-5 py-4 font-display text-base font-extrabold uppercase"
                        >
                          Grand Total
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xl font-extrabold text-[#F5C400] tabular-nums">
                          {ZUPEE_PROPOSAL.grandTotalAmount}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Highlighted Grand Total Confirmation Block */}
                <div className="mt-6 overflow-hidden rounded-2xl bg-[#110D24] text-white">
                  <div className="h-1.5 w-full bg-[#F5C400]" aria-hidden="true" />
                  <div className="p-6 sm:p-7">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="font-display text-lg font-extrabold text-white uppercase sm:text-xl">
                        {ZUPEE_PROPOSAL.budgetSummaryHeadline}
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#F5C400] tabular-nums">
                        ALL-INCLUSIVE · NPR
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                      {ZUPEE_PROPOSAL.budgetSummaryNote}
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 08. REPORTING AND PERFORMANCE MEASUREMENT */}
            <Reveal>
              <article id="section-reporting" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    08.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Reporting and Performance Measurement
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#524F62]">{ZUPEE_PROPOSAL.reportingIntro}</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {ZUPEE_PROPOSAL.reportingItems.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-4"
                    >
                      <span className="font-mono text-xs font-bold text-[#4C2BBF] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-medium text-[#110D24]">{item}</span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 rounded-xl border border-[#110D24]/10 bg-white px-5 py-4 text-sm leading-relaxed text-[#3D3954]">
                  {ZUPEE_PROPOSAL.reportingClosingNote}
                </p>
              </article>
            </Reveal>

            {/* 09. EXPECTED OUTCOME & SIGNATURE */}
            <Reveal>
              <article>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    09.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Expected Outcome
                  </h3>
                </div>

                <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3D3954]">
                  {ZUPEE_PROPOSAL.expectedOutcome.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>

                {/* Executive Closing Signature Card */}
                <div className="mt-10 overflow-hidden rounded-2xl bg-[#110D24] text-white">
                  <div className="h-1.5 w-full bg-[#F5C400]" aria-hidden="true" />
                  <div className="p-7 sm:p-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-5">
                      <div className="font-display text-2xl font-extrabold tracking-tight text-[#F5C400]">
                        Prepared by: {ZUPEE_PROPOSAL.signature.agency}
                      </div>
                      <div className="font-display text-sm font-bold text-white sm:text-base">
                        Campaign: {ZUPEE_PROPOSAL.signature.campaignLabel}
                      </div>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
                      <a
                        href={ZUPEE_PROPOSAL.signature.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#F5C400] hover:text-white"
                      >
                        Website: {ZUPEE_PROPOSAL.signature.website}
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                      <span aria-hidden="true">·</span>
                      <span>Email: {SITE_CONFIG.email}</span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PART II: COMBINED FUNMEDIA COMPANY BROCHURE                           */}
      {/* ===================================================================== */}
      <section
        id="part-brochure"
        className="scroll-mt-20 border-t border-white/10 bg-[#090909] py-16 text-white sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="border-b border-white/12 pb-8">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part II · Combined Funmedia Company Brochure
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-4xl">
                Agency Credentials, Process &amp; Visual Portfolio
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">
                Operating from Lazimpat (Kathmandu) and Damside (Pokhara), Fun Media executes
                large-scale brand activations, on-ground event operations, cinema-grade video
                documentation, and digital growth campaigns across Nepal.
              </p>
            </div>
          </Reveal>

          {/* Agency Strengths */}
          <Reveal delay={0.04}>
            <div className="mt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                01. Why Brands Partner With Fun Media
              </h3>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {WHY_FUNMEDIA_STRENGTHS.map((item) => (
                  <div key={item.number} className="border-t border-white/12 pt-5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {item.number}
                      </span>
                      <h4 className="font-display text-lg font-bold text-white">{item.title}</h4>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* 5-Step Methodology */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                02. Five-Step Delivery Process
              </h3>
              <div className="mt-6 space-y-3">
                {PROCESS_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
                  >
                    <div className="flex items-center gap-3 sm:col-span-4">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {step.number}
                      </span>
                      <span className="font-display text-base font-bold text-white">
                        {step.title}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/70 sm:col-span-8">
                      {step.description}
                    </p>
                  </div>
                ))}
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

          {/* Visual Portfolio — All 36 Photos */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                    04. Visual Portfolio Showcase
                  </h3>
                  <p className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
                    Selected Works &amp; Event Photography
                  </p>
                </div>
                <span className="font-mono text-xs text-white/55 tabular-nums">
                  {GALLERY_IMAGES.length} Verified Works (Embedded in PDF)
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {GALLERY_IMAGES.map((photo) => (
                  <div
                    key={photo.src}
                    className="aspect-square overflow-hidden rounded-lg border border-white/10 bg-white/5"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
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
                05. Selected Clients &amp; Fun Media Offices
              </h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PROJECTS.slice(0, 6).map((project) => (
                  <div
                    key={project.slug}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="text-[11px] font-semibold text-[#FF4F17]">
                      {project.category} · {project.industry}
                    </div>
                    <h4 className="font-display mt-1.5 text-base font-bold text-white">
                      {project.clientName}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">
                      {project.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 grid gap-6 rounded-2xl border border-white/12 bg-white/[0.03] p-6 sm:grid-cols-2 sm:p-8">
                {SITE_CONFIG.offices.map((office) => (
                  <div key={office.city}>
                    <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#FF4F17] uppercase">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{office.city} Office</span>
                    </div>
                    <div className="mt-1.5 text-base font-semibold text-white">
                      {office.address}
                    </div>
                    <div className="mt-0.5 text-xs text-white/60">{office.region}, Nepal</div>
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 sm:col-span-2">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75">
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#FF4F17]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                      <span>{SITE_CONFIG.email}</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloadState === 'downloading'}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#F5C400] px-6 py-2.5 text-xs font-bold tracking-wider text-[#110D24] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#ffcf1a] disabled:opacity-70 print:hidden"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      {downloadState === 'downloading' && progress
                        ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                        : `Download Complete PDF (${ZUPEE_PROPOSAL_TOTAL_PAGES} Pages)`}
                    </span>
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
