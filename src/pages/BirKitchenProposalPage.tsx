import { useState } from 'react';
import {
  Check,
  Download,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { SEOHead } from '../components/SEOHead';
import { BIR_KITCHEN_PROPOSAL } from '../data/birKitchenProposal';
import { SITE_CONFIG } from '../data/site';
import { trackEvent } from '../utils/analytics';
import {
  BIR_KITCHEN_PROPOSAL_TOTAL_PAGES,
  downloadBirKitchenProposalPdf,
} from '../utils/birKitchenProposalPdf';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import { getWhatsAppUrl } from '../utils/whatsapp';

export function BirKitchenProposalPage() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');

  async function handleDownloadPdf() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');

    try {
      await downloadBirKitchenProposalPdf();
      trackEvent('bir_kitchen_proposal_pdf_download', {
        client: BIR_KITCHEN_PROPOSAL.clientName,
        pages: BIR_KITCHEN_PROPOSAL_TOTAL_PAGES,
      });
      setDownloadState('downloaded');
      window.setTimeout(() => {
        setDownloadState('idle');
      }, 4000);
    } catch {
      setDownloadState('idle');
    }
  }

  function handlePrint() {
    trackEvent('bir_kitchen_proposal_print', { client: BIR_KITCHEN_PROPOSAL.clientName });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Admin Proposals', path: '/admin' },
    { label: 'BIR Kitchen Pokhara', path: '/admin/proposals/bir-kitchen' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Digital Marketing, Branding & Launch Proposal — BIR Kitchen Pokhara × Funmedia',
    description:
      'Integrated branding, website development, local Google SEO, and social media launch proposal prepared by Funmedia for BIR Kitchen Pokhara.',
    url: getCanonicalUrl('/admin/proposals/bir-kitchen'),
  };

  const whatsappShareUrl = getWhatsAppUrl(
    `Hello Funmedia, I reviewed the Digital Marketing, Branding & Launch Proposal (${BIR_KITCHEN_PROPOSAL.referenceId}) for BIR Kitchen Pokhara and would like to discuss next steps.`,
  );

  return (
    <>
      <SEOHead
        title="Digital Marketing, Branding & Launch Proposal | BIR Kitchen Pokhara × Funmedia"
        description="Integrated branding, website development, local Google SEO, and social media launch proposal prepared by Funmedia for BIR Kitchen Pokhara."
        keywords="BIR Kitchen Pokhara Proposal, Restaurant Marketing Agency Pokhara, Hospitality Branding Nepal, Funmedia Proposal"
        canonicalPath="/admin/proposals/bir-kitchen"
        noindex
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* COVER / HERO SECTION — OBSIDIAN & BURNISHED GOLD */}
      <section className="bg-[#0B0A09] pt-10 pb-16 text-white sm:pt-12 lg:pt-14 lg:pb-20 print:bg-[#0B0A09] print:pt-10 print:pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <Breadcrumbs items={breadcrumbs} variant="dark" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-b border-[#C89B3C]/25 pb-8">
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Funmedia Marketing Agency"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-14 w-auto select-none object-contain sm:h-16"
            />
            <div className="text-left text-xs text-white/70 sm:text-right">
              <div className="font-mono font-semibold text-[#E2BC6B] tabular-nums">
                REF: {BIR_KITCHEN_PROPOSAL.referenceId}
              </div>
              <div className="mt-1">
                Prepared by {BIR_KITCHEN_PROPOSAL.preparedBy} · Client Proposal
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="text-xs font-bold tracking-[0.18em] text-[#D8AE56] uppercase">
              {BIR_KITCHEN_PROPOSAL.partnershipTitle}
            </p>
            <h1 className="font-display mt-3 max-w-4xl text-4xl leading-[0.98] font-extrabold tracking-tight text-white uppercase [text-wrap:balance] sm:text-5xl lg:text-[3.5rem]">
              {BIR_KITCHEN_PROPOSAL.title}
            </h1>

            {/* Client Metadata Grid */}
            <div className="mt-7 grid gap-5 border-y border-[#C89B3C]/25 py-6 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#D8AE56]/80 uppercase">
                  Brand
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {BIR_KITCHEN_PROPOSAL.clientName}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#D8AE56]/80 uppercase">
                  Industry
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {BIR_KITCHEN_PROPOSAL.industry}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#D8AE56]/80 uppercase">
                  Location
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {BIR_KITCHEN_PROPOSAL.location}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#D8AE56]/80 uppercase">
                  Platforms
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {BIR_KITCHEN_PROPOSAL.platforms}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#D8AE56]/80 uppercase">
                  Social Media Fee
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#E2BC6B] tabular-nums">
                  {BIR_KITCHEN_PROPOSAL.investment.socialMediaFeeValue}
                </div>
                <div className="mt-0.5 text-[11px] text-white/60">No VAT</div>
              </div>
            </div>

            <div className="mt-6">
              <p className="max-w-3xl text-base leading-relaxed text-white/80">
                {BIR_KITCHEN_PROPOSAL.subtitle}
              </p>
            </div>

            {/* Action Controls */}
            <div className="mt-8 flex flex-wrap items-center gap-4 print:hidden">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadState === 'downloading'}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#C89B3C] px-7 py-3 text-xs font-bold tracking-wider text-[#0B0A09] uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#D8AE56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] disabled:opacity-75"
              >
                {downloadState === 'downloaded' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Proposal PDF Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      {downloadState === 'downloading'
                        ? 'Preparing Proposal PDF...'
                        : 'Download Proposal (PDF)'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-[#C89B3C]/40 bg-white/5 px-5 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#D8AE56] hover:text-[#E2BC6B]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print View</span>
              </button>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'bir_kitchen_proposal_hero' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/80 whitespace-nowrap shrink-0 transition-colors hover:text-[#E2BC6B]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>Discuss on WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
              </a>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-white/60 print:hidden">
              <span className="tabular-nums">{BIR_KITCHEN_PROPOSAL_TOTAL_PAGES} Pages (A4 PDF)</span>
              <span aria-hidden="true">·</span>
              <span>Complete BIR Kitchen Pokhara Proposal (Sections 01–15)</span>
            </div>

            {/* Clean Quick-Jump Section Links */}
            <nav
              aria-label="Proposal sections"
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/65 print:hidden"
            >
              <a href="#section-branding" className="transition-colors hover:text-[#E2BC6B]">
                04. Branding
              </a>
              <a href="#section-website" className="transition-colors hover:text-[#E2BC6B]">
                05. Website
              </a>
              <a href="#section-seo" className="transition-colors hover:text-[#E2BC6B]">
                06. Google SEO
              </a>
              <a href="#section-deliverables" className="transition-colors hover:text-[#E2BC6B]">
                10. Deliverables
              </a>
              <a href="#section-launch" className="transition-colors hover:text-[#E2BC6B]">
                11. Launch Plan
              </a>
              <a href="#section-investment" className="font-semibold text-[#E2BC6B] transition-colors hover:text-white">
                14. Investment &amp; Pricing
              </a>
            </nav>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* BIR KITCHEN POKHARA PROPOSAL (SECTIONS 01–15)                         */}
      {/* ===================================================================== */}
      <section className="bg-white py-16 text-[#12110F] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-[#12110F]/12 pb-6">
            <p className="text-xs font-bold tracking-[0.18em] text-[#9A6E1C] uppercase">
              Digital Marketing, Branding &amp; Launch Proposal
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#12110F] uppercase sm:text-4xl">
              {BIR_KITCHEN_PROPOSAL.partnershipTitle}
            </h2>
          </div>

          <div className="mt-12 space-y-14">
            {/* 01. INTRODUCTION */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    01.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Introduction
                  </h3>
                </div>
                <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.introduction.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 02. MARKETING OBJECTIVES */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    02.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Marketing Objectives
                  </h3>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {BIR_KITCHEN_PROPOSAL.objectives.map((obj, idx) => (
                    <div
                      key={obj.title}
                      className="rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] p-5"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <h4 className="font-display text-base font-bold text-[#12110F]">
                          {obj.title}
                        </h4>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#57524A]">
                        {obj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 03. SUMMARY OF SERVICES */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    03.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Summary of Services
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.summaryOfServicesIntro}
                </p>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#12110F]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0B0A09] text-xs font-bold tracking-wider text-[#E2BC6B] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Service</th>
                        <th className="px-5 py-3.5">Scope</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#12110F]/10 bg-white">
                      {BIR_KITCHEN_PROPOSAL.summaryOfServices.map((row) => (
                        <tr key={row.service} className="even:bg-[#FAF8F4]">
                          <td className="px-5 py-3.5 font-semibold text-[#12110F]">
                            {row.service}
                          </td>
                          <td className="px-5 py-3.5 text-[#3F3B36]">{row.scope}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="mt-5 rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] px-5 py-4 text-sm leading-relaxed text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.summaryOfServicesClosing}
                </p>
              </article>
            </Reveal>

            {/* 04. BRANDING & IDENTITY DEVELOPMENT */}
            <Reveal>
              <article id="section-branding" className="scroll-mt-24 border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    04.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Branding &amp; Identity Development
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.branding.intro}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#9A6E1C] uppercase">
                    Scope of Work
                  </h4>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {BIR_KITCHEN_PROPOSAL.branding.scopeOfWork.map((item, idx) => (
                      <div
                        key={item}
                        className="flex items-start gap-3 rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] p-4"
                      >
                        <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm font-medium text-[#12110F]">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Creative Direction Showcase */}
                <div className="mt-7 overflow-hidden rounded-2xl bg-[#0B0A09] text-white">
                  <div className="h-1.5 w-full bg-[#C89B3C]" aria-hidden="true" />
                  <div className="p-6 sm:p-8">
                    <div className="text-xs font-bold tracking-[0.16em] text-[#E2BC6B] uppercase">
                      Creative Direction
                    </div>
                    <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-white/90">
                      {BIR_KITCHEN_PROPOSAL.branding.creativeDirection}
                    </p>

                    <div className="mt-6 grid gap-4 border-t border-white/12 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                      {BIR_KITCHEN_PROPOSAL.branding.paletteSwatches.map((swatch) => (
                        <div key={swatch.name} className="flex items-center gap-3">
                          <span
                            className="h-10 w-10 shrink-0 rounded-lg border border-white/20"
                            style={{ backgroundColor: swatch.hex }}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="text-xs font-bold text-white">{swatch.name}</div>
                            <div className="font-mono text-[11px] text-white/60 tabular-nums">
                              {swatch.hex}
                            </div>
                            <div className="text-[11px] text-white/50">{swatch.role}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 05. WEBSITE DESIGN & DEVELOPMENT */}
            <Reveal>
              <article id="section-website" className="scroll-mt-24 border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    05.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Website Design &amp; Development
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.website.intro}
                </p>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#12110F]/10 bg-[#FAF8F4] p-6">
                    <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                      Website Sections
                    </h4>
                    <ol className="mt-4 space-y-2.5 text-sm text-[#3F3B36]">
                      {BIR_KITCHEN_PROPOSAL.website.sections.map((item, idx) => (
                        <li key={item} className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-2xl border border-[#12110F]/10 bg-white p-6">
                    <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                      Additional Features
                    </h4>
                    <ol className="mt-4 space-y-2.5 text-sm text-[#3F3B36]">
                      {BIR_KITCHEN_PROPOSAL.website.additionalFeatures.map((item, idx) => (
                        <li key={item} className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 06. GOOGLE SEO & LOCAL SEARCH */}
            <Reveal>
              <article id="section-seo" className="scroll-mt-24 border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    06.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Google SEO &amp; Local Search
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.googleSeo.intro}
                </p>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#12110F]/10 bg-[#FAF8F4] p-6">
                    <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                      Google Business Profile
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3B36]">
                      {BIR_KITCHEN_PROPOSAL.googleSeo.googleBusinessProfile.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#9A6E1C]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#12110F]/10 bg-white p-6">
                    <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                      Website SEO
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3B36]">
                      {BIR_KITCHEN_PROPOSAL.googleSeo.websiteSeo.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#9A6E1C]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Local SEO Target Keywords */}
                <div className="mt-6 rounded-2xl bg-[#0B0A09] p-6 text-white sm:p-7">
                  <div className="text-xs font-bold tracking-[0.16em] text-[#E2BC6B] uppercase">
                    Local SEO · Target Pokhara Search Terms
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">
                    {BIR_KITCHEN_PROPOSAL.googleSeo.localKeywords.join('  ·  ')}
                  </p>
                </div>
              </article>
            </Reveal>

            {/* 07. SOCIAL MEDIA MARKETING */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    07.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Social Media Marketing
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.socialMediaMarketing.intro}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#9A6E1C] uppercase">
                    Content Categories
                  </h4>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {BIR_KITCHEN_PROPOSAL.socialMediaMarketing.contentCategories.map((cat, idx) => (
                      <div
                        key={cat.title}
                        className={`rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] p-5 ${
                          idx === BIR_KITCHEN_PROPOSAL.socialMediaMarketing.contentCategories.length - 1
                            ? 'sm:col-span-2'
                            : ''
                        }`}
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                            0{idx + 1}
                          </span>
                          <h5 className="font-display text-base font-bold text-[#12110F]">
                            {cat.title}
                          </h5>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[#57524A]">
                          {cat.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 08. VIDEO & TIKTOK MARKETING */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    08.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Video &amp; TikTok Marketing
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.videoMarketing.intro}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#9A6E1C] uppercase">
                    Video Categories
                  </h4>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {BIR_KITCHEN_PROPOSAL.videoMarketing.categories.map((item, idx) => (
                      <div
                        key={item}
                        className="flex items-start gap-3 rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] p-4"
                      >
                        <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm font-medium text-[#12110F]">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-[#0B0A09] p-6 text-white">
                  <div className="text-xs font-bold tracking-[0.16em] text-[#E2BC6B] uppercase">
                    TikTok Approach
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">
                    {BIR_KITCHEN_PROPOSAL.videoMarketing.tiktokNote}
                  </p>
                </div>
              </article>
            </Reveal>

            {/* 09. STATIC & CAROUSEL CONTENT */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    09.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Static &amp; Carousel Content
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3B36]">
                  {BIR_KITCHEN_PROPOSAL.staticContent.intro}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#9A6E1C] uppercase">
                    Content Types
                  </h4>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {BIR_KITCHEN_PROPOSAL.staticContent.types.map((item, idx) => (
                      <div
                        key={item}
                        className="flex items-start gap-3 rounded-xl border border-[#12110F]/10 bg-white p-4"
                      >
                        <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm text-[#12110F]">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 10. MONTHLY CONTENT DELIVERABLES */}
            <Reveal>
              <article id="section-deliverables" className="scroll-mt-24 border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    10.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Monthly Content Deliverables
                  </h3>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#12110F]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0B0A09] text-xs font-bold tracking-wider text-[#E2BC6B] uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Deliverables</th>
                        <th className="px-5 py-3.5 text-right">Monthly Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#12110F]/10 bg-white">
                      {BIR_KITCHEN_PROPOSAL.monthlyDeliverables.rows.map((row) => (
                        <tr key={row.deliverable} className="even:bg-[#FAF8F4]">
                          <td className="px-5 py-3.5 font-medium text-[#12110F]">
                            {row.deliverable}
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono font-bold text-[#9A6E1C] tabular-nums">
                            {row.quantity}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#0B0A09] text-white">
                        <td className="px-5 py-4 font-display text-base font-extrabold uppercase">
                          {BIR_KITCHEN_PROPOSAL.monthlyDeliverables.totalHeadline}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xs font-bold tracking-wider text-[#E2BC6B] uppercase tabular-nums">
                          6 Videos + 10 Static &amp; Carousel
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="mt-5 rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] px-5 py-4 text-sm leading-relaxed text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.monthlyDeliverables.videoAdaptationNote}
                </p>

                <div className="mt-6 rounded-2xl border border-[#12110F]/10 bg-white p-6">
                  <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                    Social Media Management Includes
                  </h4>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {BIR_KITCHEN_PROPOSAL.monthlyDeliverables.managementIncludes.map((item, idx) => (
                      <div key={item} className="flex items-baseline gap-2.5 text-sm text-[#3F3B36]">
                        <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 11. PRE-OPENING & GRAND OPENING MARKETING */}
            <Reveal>
              <article id="section-launch" className="scroll-mt-24 border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    11.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Pre-Opening &amp; Grand Opening Marketing
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.launchPhases.intro}
                </p>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {BIR_KITCHEN_PROPOSAL.launchPhases.phases.map((phase, idx) => {
                    const isGrandOpening = idx === 2;
                    return (
                      <div
                        key={phase.phase}
                        className={`rounded-2xl border p-6 ${
                          isGrandOpening
                            ? 'border-[#C89B3C]/50 bg-[#0B0A09] text-white'
                            : 'border-[#12110F]/10 bg-[#FAF8F4] text-[#12110F]'
                        }`}
                      >
                        <div
                          className={`font-mono text-xs font-bold tracking-wider uppercase ${
                            isGrandOpening ? 'text-[#E2BC6B]' : 'text-[#9A6E1C]'
                          }`}
                        >
                          {phase.phase}
                        </div>
                        <h4 className="font-display mt-1.5 text-xl font-extrabold">
                          {phase.title}
                        </h4>
                        <ul
                          className={`mt-4 space-y-2 text-sm ${
                            isGrandOpening ? 'text-white/80' : 'text-[#3F3B36]'
                          }`}
                        >
                          {phase.items.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <span
                                className={`mt-2 h-1.5 w-1.5 shrink-0 ${
                                  isGrandOpening ? 'bg-[#E2BC6B]' : 'bg-[#9A6E1C]'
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

            {/* 12. REPORTING & PERFORMANCE */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    12.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Reporting &amp; Performance
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.reporting.intro}
                </p>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#12110F]/10 bg-[#FAF8F4] p-6">
                    <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                      Social Media
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3B36]">
                      {BIR_KITCHEN_PROPOSAL.reporting.socialMedia.map((item, idx) => (
                        <li key={item} className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#12110F]/10 bg-white p-6">
                    <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                      Google &amp; SEO
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3B36]">
                      {BIR_KITCHEN_PROPOSAL.reporting.googleSeo.map((item, idx) => (
                        <li key={item} className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-bold text-[#9A6E1C] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 13. EXPECTED OUTCOMES */}
            <Reveal>
              <article className="border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    13.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Expected Outcomes
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.expectedOutcomesIntro}
                </p>

                <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                  {BIR_KITCHEN_PROPOSAL.expectedOutcomes.map((outcome, idx) => (
                    <li
                      key={outcome}
                      className={`flex items-start gap-3 rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] p-4 ${
                        idx === BIR_KITCHEN_PROPOSAL.expectedOutcomes.length - 1
                          ? 'sm:col-span-2'
                          : ''
                      }`}
                    >
                      <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-[#12110F]">{outcome}</span>
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>

            {/* 14. INVESTMENT & PRICING */}
            <Reveal>
              <article id="section-investment" className="scroll-mt-24 border-b border-[#12110F]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    14.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Investment &amp; Pricing
                  </h3>
                </div>

                {/* A. One-Time Setup Services */}
                <div className="mt-6">
                  <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                    {BIR_KITCHEN_PROPOSAL.investment.setupTitle}
                  </h4>
                  <div className="mt-3 overflow-hidden rounded-2xl border border-[#12110F]/12">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#0B0A09] text-xs font-bold tracking-wider text-[#E2BC6B] uppercase">
                        <tr>
                          <th className="px-5 py-3.5">Service</th>
                          <th className="px-5 py-3.5 text-right">Pricing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#12110F]/10 bg-white">
                        {BIR_KITCHEN_PROPOSAL.investment.setupRows.map((row) => (
                          <tr key={row.service} className="even:bg-[#FAF8F4]">
                            <td className="px-5 py-3.5 font-medium text-[#12110F]">
                              {row.service}
                            </td>
                            <td className="px-5 py-3.5 text-right font-semibold text-[#9A6E1C]">
                              {row.pricing}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* B. Monthly Marketing Services */}
                <div className="mt-8">
                  <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                    {BIR_KITCHEN_PROPOSAL.investment.monthlyTitle}
                  </h4>
                  <div className="mt-3 overflow-hidden rounded-2xl border border-[#12110F]/12">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#0B0A09] text-xs font-bold tracking-wider text-[#E2BC6B] uppercase">
                        <tr>
                          <th className="px-5 py-3.5">Service</th>
                          <th className="px-5 py-3.5 text-right">Monthly Deliverables</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#12110F]/10 bg-white">
                        {BIR_KITCHEN_PROPOSAL.investment.monthlyRows.map((row) => (
                          <tr key={row.service} className="even:bg-[#FAF8F4]">
                            <td className="px-5 py-3.5 font-medium text-[#12110F]">
                              {row.service}
                            </td>
                            <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#12110F] tabular-nums">
                              {row.deliverables}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Featured Monthly Social Media Retainer Callout */}
                <div className="mt-7 overflow-hidden rounded-2xl bg-[#0B0A09] text-white">
                  <div className="h-1.5 w-full bg-[#C89B3C]" aria-hidden="true" />
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-5">
                      <div>
                        <div className="text-xs font-bold tracking-[0.16em] text-[#E2BC6B] uppercase">
                          {BIR_KITCHEN_PROPOSAL.investment.socialMediaFeeLabel}
                        </div>
                        <p className="mt-1 text-xs text-white/65">
                          Full Instagram &amp; Facebook management + 6 Videos + 10 Static/Carousel Posts monthly
                        </p>
                      </div>
                      <div className="font-mono text-2xl font-extrabold text-[#E2BC6B] tabular-nums sm:text-3xl">
                        {BIR_KITCHEN_PROPOSAL.investment.socialMediaFeeValue}
                      </div>
                    </div>

                    <dl className="mt-5 grid gap-4 sm:grid-cols-3">
                      {BIR_KITCHEN_PROPOSAL.investment.commercialNotes.map((note) => (
                        <div key={note.label}>
                          <dt className="text-xs font-bold text-[#E2BC6B]">{note.label}</dt>
                          <dd className="mt-1 text-sm text-white/80">{note.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                {/* Additional Expenses */}
                <div className="mt-6 rounded-2xl border border-[#12110F]/10 bg-[#FAF8F4] p-6">
                  <h4 className="font-display text-base font-extrabold text-[#12110F] uppercase">
                    {BIR_KITCHEN_PROPOSAL.investment.additionalExpensesTitle}
                  </h4>
                  <p className="mt-2 text-sm text-[#57524A]">
                    {BIR_KITCHEN_PROPOSAL.investment.additionalExpensesIntro}
                  </p>
                  <ul className="mt-4 grid gap-2.5 text-sm text-[#3F3B36] sm:grid-cols-2">
                    {BIR_KITCHEN_PROPOSAL.investment.additionalExpenses.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#9A6E1C]" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>

            {/* 15. NEXT STEPS & SIGNATURE */}
            <Reveal>
              <article>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                    15.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#12110F] uppercase">
                    Next Steps
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#57524A]">
                  {BIR_KITCHEN_PROPOSAL.nextStepsIntro}
                </p>

                <ol className="mt-5 space-y-3">
                  {BIR_KITCHEN_PROPOSAL.nextSteps.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-4 rounded-xl border border-[#12110F]/10 bg-[#FAF8F4] p-4"
                    >
                      <span className="font-mono text-sm font-bold text-[#9A6E1C] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-[#12110F]">{step}</span>
                    </li>
                  ))}
                </ol>

                {/* Executive Closing Signature Card */}
                <div className="mt-10 overflow-hidden rounded-2xl bg-[#0B0A09] text-white">
                  <div className="h-1.5 w-full bg-[#C89B3C]" aria-hidden="true" />
                  <div className="p-7 sm:p-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-5">
                      <div className="font-display text-2xl font-extrabold tracking-tight text-[#E2BC6B]">
                        {BIR_KITCHEN_PROPOSAL.signature.agency}
                      </div>
                      <div className="font-display text-sm font-bold text-white sm:text-base">
                        {BIR_KITCHEN_PROPOSAL.signature.motto}
                      </div>
                    </div>
                    <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/85">
                      {BIR_KITCHEN_PROPOSAL.signature.closingNote}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75">
                      <a
                        href={BIR_KITCHEN_PROPOSAL.signature.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#E2BC6B] hover:text-white"
                      >
                        Website: {BIR_KITCHEN_PROPOSAL.signature.website}
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                      <span aria-hidden="true">·</span>
                      <span>Email: {SITE_CONFIG.email}</span>
                    </div>
                    <p className="mt-5 border-t border-white/10 pt-4 text-xs italic text-white/60">
                      {BIR_KITCHEN_PROPOSAL.signature.billingDisclaimer}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 print:hidden">
                      <span className="text-xs text-white/60">
                        Pokhara (Damside) · Kathmandu (Uttardhoka, Lazimpat)
                      </span>
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        disabled={downloadState === 'downloading'}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#C89B3C] px-6 py-2.5 text-xs font-bold tracking-wider text-[#0B0A09] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#D8AE56] disabled:opacity-70"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span className="tabular-nums">
                          {downloadState === 'downloading'
                            ? 'Preparing Proposal PDF...'
                            : `Download Proposal PDF (${BIR_KITCHEN_PROPOSAL_TOTAL_PAGES} Pages)`}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
