import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Download, FileDown, Lock, Mail, MapPin, MessageCircle, Printer } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { SEOHead } from '../components/SEOHead';
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { ZUPEE_INFLUENCER_PROPOSAL } from '../data/zupeeInfluencerProposal';
import { trackEvent } from '../utils/analytics';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import { getWhatsAppUrl } from '../utils/whatsapp';
import {
  CURATED_NEPAL_BACKUP_ROSTER,
  CURATED_NEPAL_ROSTER,
} from '../services/zupeeInfluencerCrm';
import { downloadZupeeInfluencerListPdf } from '../utils/zupeeInfluencerListPdf';
import {
  downloadZupeeInfluencerProposalPdf,
  ZUPEE_INFLUENCER_PROPOSAL_TOTAL_PAGES,
} from '../utils/zupeeInfluencerProposalPdf';

export function ZupeeInfluencerProposalPage() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);

  async function handleDownloadPdf() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress({ loaded: 0, total: GALLERY_IMAGES.length });

    try {
      await downloadZupeeInfluencerProposalPdf((loaded, total) => {
        setProgress({ loaded, total });
      });
      trackEvent('zupee_influencer_proposal_pdf_download', {
        client: ZUPEE_INFLUENCER_PROPOSAL.clientCompany,
        brand: ZUPEE_INFLUENCER_PROPOSAL.brandName,
        pages: ZUPEE_INFLUENCER_PROPOSAL_TOTAL_PAGES,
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
    trackEvent('zupee_influencer_proposal_print', {
      client: ZUPEE_INFLUENCER_PROPOSAL.clientCompany,
    });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Admin Proposals', path: '/admin' },
    { label: 'Zupee Nepal (Influencer)', path: '/admin/proposals/zupee-influencer' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Influencer Marketing & Digital Campaign Proposal — Zupee Nepal × Funmedia',
    description:
      '30-creator influencer marketing campaign delivering 30 original short-form videos and 90 cross-platform placements across Instagram, Facebook, and TikTok for Zupee Nepal.',
    url: getCanonicalUrl('/admin/proposals/zupee-influencer'),
  };

  const whatsappShareUrl = getWhatsAppUrl(
    `Hello Funmedia, I reviewed the Zupee Nepal Influencer Marketing Proposal (${ZUPEE_INFLUENCER_PROPOSAL.referenceId}) and would like to discuss campaign onboarding.`,
  );

  return (
    <>
      <SEOHead
        title="Influencer Marketing Proposal | Zupee Nepal × Funmedia"
        description="Managed 30-creator influencer marketing campaign delivering 90 placements across Instagram Reels, Facebook Reels, and TikTok for Zupee Nepal."
        keywords="Zupee Nepal Influencer Marketing Proposal, Influencer Marketing Agency Nepal, Funmedia"
        canonicalPath="/admin/proposals/zupee-influencer"
        noindex
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* COVER / HERO SECTION — ROYAL INDIGO & GOLD */}
      <section className="bg-[#110D24] pt-10 pb-16 text-white sm:pt-12 lg:pt-14 lg:pb-20 print:bg-[#110D24] print:pt-10 print:pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <Breadcrumbs items={breadcrumbs} variant="dark" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-b border-white/15 pb-8">
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Funmedia Marketing Agency"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-14 w-auto select-none object-contain sm:h-16"
            />
            <div className="text-left text-xs text-white/70 sm:text-right">
              <div className="font-mono font-semibold text-[#F5C400] tabular-nums">
                REF: {ZUPEE_INFLUENCER_PROPOSAL.referenceId}
              </div>
              <div className="mt-1">
                Prepared by {ZUPEE_INFLUENCER_PROPOSAL.preparedBy} · Influencer Proposal + Agency
                Brochure
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="text-xs font-bold tracking-[0.18em] text-[#F5C400] uppercase">
              {ZUPEE_INFLUENCER_PROPOSAL.partnershipTitle}
            </p>
            <h1 className="font-display mt-3 max-w-4xl text-4xl leading-[0.98] font-extrabold tracking-tight text-white uppercase [text-wrap:balance] sm:text-5xl lg:text-6xl">
              {ZUPEE_INFLUENCER_PROPOSAL.brandName} — {ZUPEE_INFLUENCER_PROPOSAL.title}
            </h1>

            {/* Campaign Metadata Strip */}
            <div className="mt-7 grid gap-5 border-y border-white/15 py-6 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Client
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {ZUPEE_INFLUENCER_PROPOSAL.clientCompany}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-white/60 tabular-nums">
                  Reg: {ZUPEE_INFLUENCER_PROPOSAL.clientRegistrationNo}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Approved Brand
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {ZUPEE_INFLUENCER_PROPOSAL.brandName}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Platforms
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  Instagram, Facebook &amp; TikTok
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Campaign Scope
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                  30 Creators · 90 Placements
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#F5C400]/85 uppercase">
                  Total Investment ({ZUPEE_INFLUENCER_PROPOSAL.currency})
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#F5C400] tabular-nums">
                  {ZUPEE_INFLUENCER_PROPOSAL.totalInvestmentAmount}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="max-w-3xl text-base leading-relaxed text-white/80">
                {ZUPEE_INFLUENCER_PROPOSAL.subtitle}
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
                onClick={() =>
                  trackEvent('whatsapp_click', { location: 'zupee_influencer_proposal_hero' })
                }
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/80 whitespace-nowrap shrink-0 transition-colors hover:text-[#F5C400]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>Discuss on WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-white/60 print:hidden">
              <span className="tabular-nums">
                {ZUPEE_INFLUENCER_PROPOSAL_TOTAL_PAGES} Pages (A4 PDF)
              </span>
              <span aria-hidden="true">·</span>
              <span>Complete Influencer Campaign Proposal (Sections 01–08)</span>
              <span aria-hidden="true">·</span>
              <span>40% / 30% / 30% Milestones</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">All {GALLERY_IMAGES.length} Work Photos</span>
            </div>

            {/* Quick-Jump Section Links */}
            <nav
              aria-label="Proposal sections"
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/12 pt-5 text-xs text-white/65 print:hidden"
            >
              <Link
                to="/crm-admin"
                className="font-semibold text-[#F5C400] transition-colors hover:text-white"
              >
                CRM Admin Panel
              </Link>
              <a href="#section-targets" className="transition-colors hover:text-[#F5C400]">
                02. Planning Targets
              </a>
              <a href="#section-scope" className="transition-colors hover:text-[#F5C400]">
                03. Scope of Services
              </a>
              <a href="#section-platforms" className="transition-colors hover:text-[#F5C400]">
                04. 90 Placements
              </a>
              <a href="#section-tiers" className="transition-colors hover:text-[#F5C400]">
                05. Creator Tiers
              </a>
              <a href="#section-commercial" className="transition-colors hover:text-[#F5C400]">
                06. Investment (NPR 430,000)
              </a>
              <a href="#section-governance" className="transition-colors hover:text-[#F5C400]">
                07. Compliance &amp; IP
              </a>
              <a href="#part-brochure" className="transition-colors hover:text-[#F5C400]">
                Part II. Agency Brochure
              </a>
            </nav>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* STANDALONE CRM ADMIN PANEL CALLOUT                                    */}
      {/* ===================================================================== */}
      <section className="border-y border-[#110D24]/12 bg-[#F7F6FB] py-10 text-[#110D24] print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4C2BBF] text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-[#4C2BBF] uppercase">
                Separate Admin Panel
              </p>
              <h2 className="font-display mt-0.5 text-lg font-extrabold tracking-tight text-[#110D24] uppercase sm:text-xl">
                Zupee Nepal Influencer Tracking CRM
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#524F62] sm:text-sm">
                Managed in its own password-protected CRM admin workspace for roster approvals, deliverables, legal clearances, and payouts.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => downloadZupeeInfluencerListPdf()}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#4C2BBF]/30 bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-[#4C2BBF] uppercase whitespace-nowrap shrink-0 transition-colors hover:border-[#4C2BBF] hover:bg-[#4C2BBF] hover:text-white"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>
                Download Roster PDF (
                {CURATED_NEPAL_ROSTER.length + CURATED_NEPAL_BACKUP_ROSTER.length})
              </span>
            </button>
            <Link
              to="/crm-admin"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#4C2BBF] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#3e22a0]"
            >
              <span>Open CRM Admin</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PART I: ZUPEE NEPAL INFLUENCER MARKETING PROPOSAL (01–08)             */}
      {/* ===================================================================== */}
      <section className="bg-white py-16 text-[#110D24] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-[#110D24]/12 pb-6">
            <p className="text-xs font-bold tracking-[0.18em] text-[#4C2BBF] uppercase">
              Part I · Influencer Marketing &amp; Digital Campaign Proposal
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#110D24] uppercase sm:text-4xl">
              {ZUPEE_INFLUENCER_PROPOSAL.partnershipTitle}
            </h2>
          </div>

          <div className="mt-12 space-y-14">
            {/* 01. EXECUTIVE OVERVIEW */}
            <Reveal>
              <article className="border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    01.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Executive Overview
                  </h3>
                </div>
                <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3D3954]">
                  {ZUPEE_INFLUENCER_PROPOSAL.overview.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
                <div className="mt-6 grid gap-4 rounded-2xl border border-[#110D24]/10 bg-[#F7F6FB] p-5 sm:grid-cols-3">
                  <div>
                    <div className="text-[11px] font-bold tracking-[0.14em] text-[#4C2BBF] uppercase">
                      Campaign Focus
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#110D24]">
                      {ZUPEE_INFLUENCER_PROPOSAL.industry}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold tracking-[0.14em] text-[#4C2BBF] uppercase">
                      Engagement Term
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#110D24]">
                      {ZUPEE_INFLUENCER_PROPOSAL.campaignCommitment}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold tracking-[0.14em] text-[#4C2BBF] uppercase">
                      Client Organization
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#110D24]">
                      {ZUPEE_INFLUENCER_PROPOSAL.clientCompany} (Penang, Malaysia)
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 02. CAMPAIGN OBJECTIVES & PLANNING TARGETS */}
            <Reveal>
              <article id="section-targets" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    02.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Objectives &amp; Planning Targets
                  </h3>
                </div>

                {/* 4 KPI Planning Target Cards */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {ZUPEE_INFLUENCER_PROPOSAL.planningTargets.map((kpi, idx) => {
                    const isDark = idx >= 2;
                    return (
                      <div
                        key={kpi.indicator}
                        className={`rounded-2xl border p-5 ${
                          isDark
                            ? 'border-[#F5C400]/45 bg-[#110D24] text-white'
                            : 'border-[#110D24]/10 bg-[#F7F6FB] text-[#110D24]'
                        }`}
                      >
                        <div
                          className={`font-mono text-2xl font-extrabold tabular-nums ${
                            isDark ? 'text-[#F5C400]' : 'text-[#4C2BBF]'
                          }`}
                        >
                          {kpi.target}
                        </div>
                        <div
                          className={`mt-2 text-xs font-semibold leading-snug ${
                            isDark ? 'text-white/85' : 'text-[#3D3954]'
                          }`}
                        >
                          {kpi.indicator}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] px-5 py-3.5 text-xs leading-relaxed text-[#524F62]">
                  {ZUPEE_INFLUENCER_PROPOSAL.targetsDisclaimer}
                </p>

                {/* 5 Objectives Grid */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {ZUPEE_INFLUENCER_PROPOSAL.objectives.map((objective, idx) => (
                    <div
                      key={objective}
                      className={`rounded-xl border border-[#110D24]/10 bg-white p-5 ${
                        idx === ZUPEE_INFLUENCER_PROPOSAL.objectives.length - 1
                          ? 'sm:col-span-2'
                          : ''
                      }`}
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

            {/* 03. SCOPE OF SERVICES */}
            <Reveal>
              <article id="section-scope" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    03.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Scope of Services
                  </h3>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {ZUPEE_INFLUENCER_PROPOSAL.scopePillars.map((pillar) => (
                    <div
                      key={pillar.code}
                      className="rounded-2xl border border-[#110D24]/10 bg-[#F7F6FB] p-6"
                    >
                      <div className="font-mono text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                        Pillar {pillar.code}
                      </div>
                      <h4 className="font-display mt-1.5 text-xl font-extrabold text-[#110D24]">
                        {pillar.title}
                      </h4>
                      <ul className="mt-4 space-y-2.5 text-sm text-[#3D3954]">
                        {pillar.items.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#4C2BBF]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 04. PLATFORM DELIVERABLES MATRIX */}
            <Reveal>
              <article id="section-platforms" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    04.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Platform Deliverables Matrix
                  </h3>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#110D24]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#110D24] text-xs font-bold tracking-wider text-[#F5C400] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Platform</th>
                        <th className="hidden px-5 py-3.5 sm:table-cell">Distribution Focus</th>
                        <th className="px-5 py-3.5 text-right">Monthly Deliverables</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#110D24]/10 bg-white">
                      {ZUPEE_INFLUENCER_PROPOSAL.platformDeliverables.map((row) => (
                        <tr key={row.platform} className="even:bg-[#F7F6FB]">
                          <td className="px-5 py-4 font-semibold text-[#110D24]">{row.platform}</td>
                          <td className="hidden px-5 py-4 text-[#524F62] sm:table-cell">
                            {row.notes}
                          </td>
                          <td className="px-5 py-4 text-right font-mono font-bold text-[#4C2BBF] tabular-nums">
                            {row.deliverables}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#110D24] text-white">
                        <td
                          colSpan={2}
                          className="px-5 py-4 font-display text-base font-extrabold uppercase"
                        >
                          Total Platform Placements (30 Original Videos × 3 Platforms)
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xl font-extrabold text-[#F5C400] tabular-nums">
                          90
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="mt-4 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] px-5 py-3.5 text-sm leading-relaxed text-[#524F62]">
                  {ZUPEE_INFLUENCER_PROPOSAL.platformNote}
                </p>
              </article>
            </Reveal>

            {/* 05. INFLUENCER TIER STRUCTURE & COMPENSATION */}
            <Reveal>
              <article id="section-tiers" className="scroll-mt-24 border-b border-[#110D24]/10 pb-12">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                      05.
                    </span>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                      Influencer Tier Structure &amp; Compensation
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#524F62] tabular-nums">
                    30 Creators · NPR 280,000 Creator Pool
                  </span>
                </div>

                <div className="mt-6 overflow-x-auto rounded-2xl border border-[#110D24]/12">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-[#110D24] text-xs font-bold tracking-wider text-[#F5C400] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Category</th>
                        <th className="px-5 py-3.5">Follower Range</th>
                        <th className="px-5 py-3.5 text-right">Quantity</th>
                        <th className="px-5 py-3.5 text-right">Fee / Creator</th>
                        <th className="hidden px-5 py-3.5 md:table-cell">Pool Share</th>
                        <th className="px-5 py-3.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#110D24]/10 bg-white">
                      {ZUPEE_INFLUENCER_PROPOSAL.influencerTiers.map((tier) => (
                        <tr key={tier.category} className="even:bg-[#F7F6FB]">
                          <td className="px-5 py-4 font-semibold text-[#110D24]">
                            {tier.category}
                          </td>
                          <td className="px-5 py-4 font-mono text-xs text-[#524F62] tabular-nums">
                            {tier.followerRange}
                          </td>
                          <td className="px-5 py-4 text-right font-mono font-bold text-[#110D24] tabular-nums">
                            {tier.quantity}
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-[#3D3954] tabular-nums">
                            {tier.feePerInfluencer}
                          </td>
                          <td className="hidden px-5 py-4 md:table-cell">
                            <div className="flex items-center gap-2.5">
                              <div className="h-2 w-24 overflow-hidden rounded-full bg-[#110D24]/10">
                                <div
                                  className="h-full rounded-full bg-[#4C2BBF]"
                                  style={{ width: `${Math.min(100, tier.sharePercent * 2.5)}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs text-[#524F62] tabular-nums">
                                {tier.sharePercent.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right font-mono font-bold text-[#4C2BBF] tabular-nums">
                            {tier.total}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#110D24] text-white">
                        <td
                          colSpan={2}
                          className="px-5 py-4 font-display text-base font-extrabold uppercase"
                        >
                          Total Influencer Allocation
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-base font-extrabold text-white tabular-nums">
                          {ZUPEE_INFLUENCER_PROPOSAL.influencerTotals.quantity}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xs text-white/60">
                          Blended Tiers
                        </td>
                        <td className="hidden px-5 py-4 font-mono text-xs text-white/75 tabular-nums md:table-cell">
                          100.0%
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-lg font-extrabold text-[#F5C400] tabular-nums">
                          {ZUPEE_INFLUENCER_PROPOSAL.influencerTotals.amount}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {ZUPEE_INFLUENCER_PROPOSAL.influencerTerms.map((term, idx) => (
                    <div
                      key={term}
                      className="flex items-start gap-3 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-4"
                    >
                      <span className="font-mono text-xs font-bold text-[#4C2BBF] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-[#3D3954]">{term}</span>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 06. COMMERCIAL INVESTMENT & PAYMENT SCHEDULE */}
            <Reveal>
              <article
                id="section-commercial"
                className="scroll-mt-24 border-b border-[#110D24]/10 pb-12"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    06.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Commercial Investment &amp; Payment Schedule
                  </h3>
                </div>

                {/* Commercial Breakdown Table */}
                <div className="mt-6 overflow-hidden rounded-2xl border border-[#110D24]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#110D24] text-xs font-bold tracking-wider text-[#F5C400] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Commercial Component</th>
                        <th className="px-5 py-3.5 text-right">Amount (NPR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#110D24]/10 bg-white">
                      {ZUPEE_INFLUENCER_PROPOSAL.commercialRows.map((row) => (
                        <tr
                          key={row.description}
                          className={row.isTotal ? 'bg-[#110D24] text-white' : 'even:bg-[#F7F6FB]'}
                        >
                          <td
                            className={`px-5 py-4 ${
                              row.isTotal
                                ? 'font-display text-base font-extrabold uppercase'
                                : 'font-medium text-[#110D24]'
                            }`}
                          >
                            {row.description}
                          </td>
                          <td
                            className={`px-5 py-4 text-right font-mono font-bold tabular-nums ${
                              row.isTotal ? 'text-xl text-[#F5C400]' : 'text-[#4C2BBF]'
                            }`}
                          >
                            {row.amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 3-Instalment Payment Schedule Table */}
                <div className="mt-8">
                  <h4 className="font-display text-lg font-extrabold tracking-tight text-[#110D24] uppercase">
                    Three-Instalment Milestone Schedule (40% / 30% / 30%)
                  </h4>
                  <div className="mt-4 overflow-x-auto rounded-2xl border border-[#110D24]/12">
                    <table className="w-full min-w-[540px] text-left text-sm">
                      <thead className="bg-[#110D24] text-xs font-bold tracking-wider text-[#F5C400] uppercase">
                        <tr>
                          <th className="px-5 py-3.5">Instalment</th>
                          <th className="px-5 py-3.5">Payment Milestone</th>
                          <th className="px-5 py-3.5 text-right">Share</th>
                          <th className="px-5 py-3.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#110D24]/10 bg-white">
                        {ZUPEE_INFLUENCER_PROPOSAL.paymentSchedule.map((ms) => (
                          <tr key={ms.instalment} className="even:bg-[#F7F6FB]">
                            <td className="px-5 py-4 font-semibold text-[#110D24] whitespace-nowrap">
                              {ms.instalment}
                            </td>
                            <td className="px-5 py-4 text-[#3D3954]">{ms.milestone}</td>
                            <td className="px-5 py-4 text-right font-mono font-bold text-[#4C2BBF] tabular-nums">
                              {ms.percentage}
                            </td>
                            <td className="px-5 py-4 text-right font-mono font-bold text-[#110D24] tabular-nums whitespace-nowrap">
                              {ms.amount}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-[#110D24] text-white">
                          <td
                            colSpan={2}
                            className="px-5 py-4 font-display text-base font-extrabold uppercase"
                          >
                            Total Campaign Investment
                          </td>
                          <td className="px-5 py-4 text-right font-mono font-bold text-white tabular-nums">
                            100%
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-lg font-extrabold text-[#F5C400] tabular-nums">
                            {ZUPEE_INFLUENCER_PROPOSAL.totalInvestmentAmount}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Payment Conditions */}
                <div className="mt-6 rounded-2xl border border-[#110D24]/10 bg-[#F7F6FB] p-6">
                  <div className="font-mono text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                    Invoicing &amp; Commercial Conditions
                  </div>
                  <ul className="mt-3.5 space-y-2.5 text-sm text-[#3D3954]">
                    {ZUPEE_INFLUENCER_PROPOSAL.paymentConditions.map((cond) => (
                      <li key={cond} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#4C2BBF]"
                          aria-hidden="true"
                        />
                        <span>{cond}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>

            {/* 07. APPROVAL WORKFLOW, IP & COMPLIANCE */}
            <Reveal>
              <article
                id="section-governance"
                className="scroll-mt-24 border-b border-[#110D24]/10 pb-12"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    07.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Approval Workflow, Usage Rights &amp; Compliance
                  </h3>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {ZUPEE_INFLUENCER_PROPOSAL.governance.map((item, idx) => {
                    const isCompliance = idx === 2;
                    return (
                      <div
                        key={item.title}
                        className={`rounded-2xl border p-6 ${
                          isCompliance
                            ? 'border-[#F5C400]/45 bg-[#110D24] text-white'
                            : 'border-[#110D24]/10 bg-[#F7F6FB] text-[#110D24]'
                        }`}
                      >
                        <h4
                          className={`font-display text-lg font-extrabold ${
                            isCompliance ? 'text-[#F5C400]' : 'text-[#110D24]'
                          }`}
                        >
                          {item.title}
                        </h4>
                        <ul
                          className={`mt-4 space-y-2.5 text-sm ${
                            isCompliance ? 'text-white/85' : 'text-[#3D3954]'
                          }`}
                        >
                          {item.points.map((pt) => (
                            <li key={pt} className="flex items-start gap-2.5">
                              <span
                                className={`mt-2 h-1.5 w-1.5 shrink-0 ${
                                  isCompliance ? 'bg-[#F5C400]' : 'bg-[#4C2BBF]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </article>
            </Reveal>

            {/* 08. IMPLEMENTATION ROADMAP & EXECUTIVE SIGN-OFF */}
            <Reveal>
              <article>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#4C2BBF] tabular-nums">
                    08.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#110D24] uppercase">
                    Implementation Roadmap &amp; Next Steps
                  </h3>
                </div>

                <div className="mt-6 space-y-3">
                  {ZUPEE_INFLUENCER_PROPOSAL.nextSteps.map((step, idx) => (
                    <div
                      key={step}
                      className="flex items-start gap-4 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-4 sm:p-5"
                    >
                      <span className="font-mono text-xs font-bold tracking-wider text-[#4C2BBF] uppercase whitespace-nowrap tabular-nums">
                        Step 0{idx + 1}
                      </span>
                      <p className="text-sm font-medium leading-relaxed text-[#110D24]">{step}</p>
                    </div>
                  ))}
                </div>

                {/* Executive Closing Signature Card */}
                <div className="mt-10 overflow-hidden rounded-2xl bg-[#110D24] text-white">
                  <div className="h-1.5 w-full bg-[#F5C400]" aria-hidden="true" />
                  <div className="p-7 sm:p-9">
                    <p className="max-w-3xl text-sm leading-relaxed text-white/80">
                      {ZUPEE_INFLUENCER_PROPOSAL.signature.closingNote}
                    </p>

                    <div className="mt-6 grid gap-6 border-y border-white/12 py-6 sm:grid-cols-2">
                      <div>
                        <div className="font-mono text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
                          Service Provider
                        </div>
                        <div className="font-display mt-1 text-xl font-extrabold text-white">
                          {ZUPEE_INFLUENCER_PROPOSAL.signature.agency}
                        </div>
                        <div className="mt-1 text-xs text-white/75">
                          {ZUPEE_INFLUENCER_PROPOSAL.agencyRepresentative}
                        </div>
                        <div className="mt-0.5 text-xs text-white/60">
                          {ZUPEE_INFLUENCER_PROPOSAL.agencyAddress}
                        </div>
                      </div>

                      <div>
                        <div className="font-mono text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
                          Client — Approved Brand: {ZUPEE_INFLUENCER_PROPOSAL.brandName}
                        </div>
                        <div className="font-display mt-1 text-xl font-extrabold text-white">
                          {ZUPEE_INFLUENCER_PROPOSAL.clientCompany}
                        </div>
                        <div className="mt-1 text-xs text-white/75">
                          {ZUPEE_INFLUENCER_PROPOSAL.clientContacts[0].name} (
                          {ZUPEE_INFLUENCER_PROPOSAL.clientContacts[0].role})
                        </div>
                        <div className="mt-0.5 text-xs text-white/60">
                          Witness: {ZUPEE_INFLUENCER_PROPOSAL.clientContacts[1].name} (Marketing
                          Director)
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
                      <a
                        href={ZUPEE_INFLUENCER_PROPOSAL.signature.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#F5C400] hover:text-white"
                      >
                        Website: {ZUPEE_INFLUENCER_PROPOSAL.signature.website}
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
                Operating from Lazimpat (Kathmandu) and Damside (Pokhara), Funmedia delivers
                vetted creator campaigns, short-form video production, social media management, and
                brand activations across Nepal.
              </p>
            </div>
          </Reveal>

          {/* Agency Strengths */}
          <Reveal delay={0.04}>
            <div className="mt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                01. Why Brands Partner With Funmedia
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
                    Selected Works &amp; Campaign Photography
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
                05. Selected Clients &amp; Funmedia Offices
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
                        : 'Download Complete PDF'}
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
