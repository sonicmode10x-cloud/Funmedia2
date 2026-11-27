import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { CategoryIcon } from '../components/CategoryIcon';
import { SERVICES } from '../data/services';
import { PROJECTS } from '../data/projects';
import { GALLERY_IMAGES } from '../data/gallery';
import { SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import { trackEvent } from '../utils/analytics';
import { getWhatsAppUrl } from '../utils/whatsapp';
import {
  generateBrochureProposalPdf,
  PROPOSAL_TIERS,
  PROPOSAL_TOTAL_PAGES,
} from '../utils/brochureProposalPdf';

const INDUSTRY_PRESETS = [
  'Hospitality, Hotels & Resorts',
  'Restaurants, Cafes & Lounges',
  'Clubs, Nightlife & Live Events',
  'Automotive & Mobility',
  'Consumer Brand & Retail',
  'Corporate, Finance & Tech',
  'Real Estate & Architecture',
  'Agribusiness & Manufacturing',
];

const TIMELINE_OPTIONS = [
  '1 Month Campaign Sprint',
  '3 Months Growth Retainer',
  '6 Months Brand & Performance Partnership',
  '12 Months Full-Service Retainer',
  'Custom Project Timeline',
];

const DEFAULT_SELECTED_SLUGS = [
  'digital-marketing-agency-nepal',
  'social-media-marketing',
  'content-creation',
  'video-production',
  'meta-ads',
  'website-development',
];

export function BrochureProposalPage() {
  const clientName = '';
  const clientContact = '';
  const clientIndustry = INDUSTRY_PRESETS[0];
  const projectObjective =
    'Elevate brand presence, produce cinema-grade social and video campaigns, and drive measurable customer enquiries across Nepal.';
  const selectedServiceSlugs = DEFAULT_SELECTED_SLUGS;
  const selectedTierId = 'full-funnel';
  const timeline = TIMELINE_OPTIONS[2];
  const customNotes =
    'Includes dedicated creative direction, bi-weekly strategy syncs, content shoot scheduling in Kathmandu or Pokhara, and transparent monthly KPI reporting.';
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const issueDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  }, []);

  const documentReference = useMemo(() => {
    const clean = clientName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4);
    return `FM-2026-${clean || 'PROP'}`;
  }, [clientName]);

  const selectedServices = useMemo(() => {
    if (selectedServiceSlugs.length === 0) return SERVICES.slice(0, 6);
    return SERVICES.filter((s) => selectedServiceSlugs.includes(s.slug));
  }, [selectedServiceSlugs]);

  const activeTier = useMemo(() => {
    return PROPOSAL_TIERS.find((t) => t.id === selectedTierId) || PROPOSAL_TIERS[1];
  }, [selectedTierId]);

  async function handleDownloadPdf() {
    if (isGenerating) return;
    setIsGenerating(true);
    setPdfProgress({ loaded: 0, total: GALLERY_IMAGES.length });
    try {
      await generateBrochureProposalPdf(
        {
          clientName,
          clientContact,
          clientIndustry,
          projectObjective,
          selectedServiceSlugs,
          selectedTierId,
          timeline,
          customNotes,
          documentReference,
          issueDate,
        },
        (loaded, total) => setPdfProgress({ loaded, total }),
      );
      trackEvent('brochure_proposal_download', {
        client: clientName.trim() || 'standard',
        tier: selectedTierId,
        services_count: selectedServices.length,
        photos_count: GALLERY_IMAGES.length,
      });
      setDownloadedNotice(true);
      setTimeout(() => setDownloadedNotice(false), 5000);
    } finally {
      setIsGenerating(false);
      setPdfProgress(null);
    }
  }

  function handlePrintDocument() {
    trackEvent('brochure_proposal_print', {
      client: clientName.trim() || 'standard',
      tier: selectedTierId,
    });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Brochure & Proposal', path: '/brochure' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Funmedia Company Brochure & Client Proposal Generator',
    description:
      'Download the official Funmedia company brochure combined with a customizable client marketing proposal for brands in Kathmandu, Pokhara, and Nepal.',
    url: getCanonicalUrl('/brochure'),
  };

  const whatsappProposalSummary = getWhatsAppUrl(
    `Hello Funmedia, I downloaded the Company Brochure & Proposal (${documentReference})${
      clientName.trim() ? ` for ${clientName.trim()}` : ''
    }. Selected package: ${activeTier.name}. I would like to discuss next steps.`,
  );

  return (
    <>
      <SEOHead
        title="Company Brochure & Client Proposal | Funmedia Nepal"
        description="Download Funmedia's official company credentials brochure combined with a tailored client marketing proposal covering social media, video production, ads, and web development."
        keywords="Funmedia Company Brochure, Digital Marketing Proposal Nepal, Agency Credentials PDF Kathmandu Pokhara"
        canonicalPath="/brochure"
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* Top Hero Header */}
      <section className="bg-[#090909] pt-28 pb-14 text-white sm:pt-32 lg:pt-36 lg:pb-18 print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbs} variant="dark" />

          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#FF4F17] uppercase">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AGENCY CREDENTIALS + CLIENT PROPOSAL</span>
              </span>
              <h1 className="font-display mt-3 text-4xl leading-[0.98] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-6xl">
                Company Brochure &amp; Client Proposal
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Download our ready-to-send {PROPOSAL_TOTAL_PAGES}-page PDF combining Funmedia&apos;s agency brochure, all {GALLERY_IMAGES.length} photos of our works, 12 core capabilities, and a tailored partnership proposal for your client.
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
                <Link
                  to="/proposal/arcfox"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-[#FF4F17]"
                >
                  <span>ARCFOX Nepal Proposal + Brochure</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                </Link>
                <Link
                  to="/proposal/hilife"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors hover:text-[#FF4F17]"
                >
                  <span>Hilife Foods Proposal + Brochure</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGenerating}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#FF4F17] px-6 py-3.5 text-xs font-bold tracking-wider text-white uppercase shadow-lg transition-all hover:bg-[#e54310] active:scale-[0.99] disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">
                  {isGenerating && pdfProgress
                    ? `Preparing PDF (${pdfProgress.loaded}/${pdfProgress.total})...`
                    : 'Download Combined PDF'}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrintDocument}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:border-[#FF4F17] hover:text-[#FF4F17]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          {downloadedNotice && (
            <div
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#25D366]/40 bg-[#121214] px-5 py-3.5 text-xs text-white"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                <span>
                  Your combined <strong>Funmedia Brochure &amp; Client Proposal PDF</strong> ({documentReference}) has been downloaded.
                </span>
              </div>
              <a
                href={whatsappProposalSummary}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-[#FF4F17] hover:underline"
              >
                <span>Share via WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Live Brochure & Proposal Document */}
      <section className="bg-[#F3F4F6] py-12 sm:py-16 print:bg-white print:py-0">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
          <div>
            {/* Live Combined Company Brochure & Client Proposal Document */}
            <div className="space-y-8 print:space-y-6">
              {/* DOCUMENT SHEET 1: BROCHURE COVER & AGENCY PROFILE */}
              <Reveal>
                <div className="overflow-hidden rounded-[28px] bg-[#090909] text-white shadow-xl ring-1 ring-white/10 print:rounded-none print:shadow-none">
                  <div className="h-2 w-full bg-[#FF4F17]" />
                  <div className="p-7 sm:p-10">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/15 pb-6">
                      <div className="flex items-center">
                        <img
                          src={SITE_CONFIG.logoUrl}
                          alt="Funmedia Marketing Agency"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          className="h-14 w-auto select-none object-contain sm:h-16"
                        />
                      </div>

                      <div className="text-right font-mono text-xs text-white/70">
                        <div className="font-bold text-white">REF: {documentReference}</div>
                        <div>Issued: {issueDate}</div>
                      </div>
                    </div>

                    {/* Cover Title */}
                    <div className="mt-8">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4F17]/15 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#FF4F17] uppercase">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>Part 01 · Official Company Brochure &amp; Executive Brief</span>
                      </span>
                      <h2 className="font-display mt-4 text-3xl leading-[0.96] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                        We Make Brands{' '}
                        <span className="text-[#FF4F17]">Impossible to Ignore.</span>
                      </h2>
                      <p className="mt-4 text-sm leading-relaxed text-white/75">
                        Funmedia is a full-service creative and digital marketing agency operating from Kathmandu and Pokhara, Nepal. We unify brand strategy, social media ecosystems, commercial video production, photography, influencer campaigns, performance advertising, and high-converting websites into one growth partnership.
                      </p>
                    </div>

                    {/* Prepared Exclusively For Card */}
                    <div className="mt-8 rounded-2xl border border-[#FF4F17]/40 bg-[#141417] p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-bold tracking-[0.2em] text-[#FF4F17] uppercase">
                          PROPOSAL PREPARED FOR
                        </span>
                        <span className="rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-white/80">
                          {clientIndustry}
                        </span>
                      </div>

                      <div className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                        {clientName.trim() || 'Valued Client Partner'}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-white/70">
                        <span className="inline-flex items-center gap-1.5">
                          <UserCheck className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                          <span>Attention: {clientContact.trim() || 'Leadership & Marketing Team'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                          <span>Target Timeline: {timeline}</span>
                        </span>
                      </div>

                      <p className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-white/85">
                        <strong className="text-[#FF4F17]">Mandate &amp; Objective:</strong>{' '}
                        {projectObjective}
                      </p>
                    </div>

                    {/* 5 Core Agency Strengths */}
                    <div className="mt-8">
                      <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                        Why Leading Brands Choose Funmedia
                      </h3>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {WHY_FUNMEDIA_STRENGTHS.map((item) => (
                          <div
                            key={item.number}
                            className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#FF4F17]">
                                {item.number}
                              </span>
                              <span className="font-display text-sm font-bold text-white uppercase">
                                {item.title}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                              {item.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* DOCUMENT SHEET 2: CAPABILITIES, SELECTED SCOPE & PORTFOLIO CREDENTIALS */}
              <Reveal delay={0.05}>
                <div className="overflow-hidden rounded-[28px] bg-white p-7 text-[#090909] shadow-sm ring-1 ring-black/6 sm:p-10 print:rounded-none print:shadow-none">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4">
                    <div>
                      <span className="text-[11px] font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                        Part 02 · Brochure Capabilities &amp; Tailored Scope
                      </span>
                      <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl">
                        Proposed Scope of Work
                      </h2>
                    </div>
                    <span className="rounded-full bg-[#090909] px-3.5 py-1 text-xs font-bold text-white">
                      {selectedServices.length} Active Modules
                    </span>
                  </div>

                  {/* Detailed Scope Cards */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {selectedServices.map((service) => (
                      <div
                        key={service.slug}
                        className="flex flex-col justify-between rounded-2xl border border-black/10 bg-[#F9FAFB] p-5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#090909] text-[#FF4F17]">
                              <CategoryIcon name={service.iconKey} className="h-4 w-4" />
                            </span>
                            <span className="font-mono text-xs font-bold text-[#FF4F17]">
                              MODULE {service.number}
                            </span>
                          </div>
                          <h3 className="font-display mt-3 text-lg font-extrabold text-[#090909] uppercase">
                            {service.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                            {service.shortDescription}
                          </p>
                        </div>

                        <ul className="mt-4 space-y-1.5 border-t border-black/8 pt-3 text-xs text-[#090909]">
                          {service.deliverables.slice(0, 3).map((deliv) => (
                            <li key={deliv} className="flex items-start gap-2">
                              <Check
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4F17]"
                                aria-hidden="true"
                              />
                              <span>{deliv}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Proven Client Credentials */}
                  <div className="mt-9 border-t border-black/10 pt-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                          PROVEN TRACK RECORD IN NEPAL
                        </span>
                        <h3 className="font-display mt-0.5 text-xl font-extrabold text-[#090909] uppercase">
                          Selected Client Case Studies
                        </h3>
                      </div>
                      <Link
                        to="/work"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#FF4F17] hover:underline print:hidden"
                      >
                        <span>View full portfolio</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {PROJECTS.slice(0, 6).map((project) => (
                        <div
                          key={project.slug}
                          className="rounded-2xl bg-[#090909] p-4 text-white"
                        >
                          <div className="text-[10px] font-bold tracking-wider text-[#FF4F17] uppercase">
                            {project.category}
                          </div>
                          <div className="font-display mt-1 text-base font-extrabold text-white">
                            {project.clientName}
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-white/70">
                            {project.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* DOCUMENT SHEET 3: VISUAL PORTFOLIO — ALL PHOTOS OF OUR WORKS */}
              <Reveal delay={0.08}>
                <div className="overflow-hidden rounded-[28px] bg-white p-7 text-[#090909] shadow-sm ring-1 ring-black/6 sm:p-10 print:rounded-none print:shadow-none">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-4">
                    <div>
                      <span className="text-[11px] font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                        Part 03 · Visual Portfolio Showcase
                      </span>
                      <h2 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl">
                        Our Works Gallery
                      </h2>
                    </div>
                    <span className="text-xs font-semibold text-[#52525B] tabular-nums">
                      All {GALLERY_IMAGES.length} Photos Included in PDF
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                    {GALLERY_IMAGES.map((photo) => (
                      <div
                        key={photo.src}
                        className="aspect-square overflow-hidden rounded-xl bg-[#F3F4F6]"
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

              {/* DOCUMENT SHEET 4: DIRECT CONTACT & SIGN-OFF */}
              <Reveal delay={0.1}>
                <div className="overflow-hidden rounded-[28px] bg-white p-7 text-[#090909] shadow-sm ring-1 ring-black/6 sm:p-10 print:rounded-none print:shadow-none">
                  {/* Direct Contact & Sign-Off Block */}
                  <div className="rounded-2xl bg-[#090909] p-6 text-white">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] text-[#FF4F17] uppercase">
                          NEXT STEPS &amp; ENQUIRIES
                        </span>
                        <h4 className="font-display mt-1 text-xl font-extrabold text-white uppercase">
                          Ready to Launch Together?
                        </h4>
                        <div className="mt-3 space-y-1.5 text-xs text-white/85">
                          <div className="flex items-center gap-2">
                            <MessageCircle
                              className="h-3.5 w-3.5 text-[#25D366]"
                              aria-hidden="true"
                            />
                            <span>WhatsApp Enquiries: {SITE_CONFIG.whatsappDisplay}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                            <span>{SITE_CONFIG.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                            <span>Uttardhoka, Lazimpat (Kathmandu) &amp; Damside (Pokhara)</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col justify-between border-t border-white/15 pt-4 sm:border-t-0 sm:border-l sm:pl-6 sm:pt-0">
                        <div className="text-xs text-white/75">
                          Download the PDF to share with stakeholders or send your tailored proposal summary directly to our team on WhatsApp.
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2.5 print:hidden">
                          <button
                            type="button"
                            onClick={handleDownloadPdf}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF4F17] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#e54310]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download PDF</span>
                          </button>
                          <a
                            href={whatsappProposalSummary}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent('whatsapp_click', { location: 'brochure_footer_card' })
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#090909] transition-colors hover:bg-[#25D366] hover:text-white"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Approve via WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
