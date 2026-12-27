import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, FileDown, FileText, LogOut, MessageSquareText, ShieldCheck } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { setCrmAdminUnlocked } from '../components/CrmAdminGuard';
import { OutreachMessageGenerator } from '../components/OutreachMessageGenerator';
import { ZupeeInfluencerCrm } from '../components/ZupeeInfluencerCrm';
import {
  CURATED_NEPAL_BACKUP_ROSTER,
  CURATED_NEPAL_ROSTER,
  type ZupeeInfluencerRecord,
} from '../services/zupeeInfluencerCrm';
import { downloadZupeeInfluencerListPdf } from '../utils/zupeeInfluencerListPdf';

export function CrmAdminPage() {
  const navigate = useNavigate();
  const [liveRecords, setLiveRecords] = useState<ZupeeInfluencerRecord[]>([]);
  const [selectedMessageRecord, setSelectedMessageRecord] =
    useState<ZupeeInfluencerRecord | null>(null);
  const [pdfSaved, setPdfSaved] = useState(false);

  function handleLockCrmAdmin() {
    setCrmAdminUnlocked(false);
    navigate('/', { replace: true });
  }

  function handleDownloadPdf() {
    downloadZupeeInfluencerListPdf(liveRecords);
    setPdfSaved(true);
    window.setTimeout(() => setPdfSaved(false), 3000);
  }

  function scrollToMessageGenerator() {
    document
      .getElementById('section-message-generator')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelectForMessage(record: ZupeeInfluencerRecord) {
    setSelectedMessageRecord(record);
    scrollToMessageGenerator();
  }

  return (
    <>
      <SEOHead
        title="CRM Admin — Zupee Nepal Influencer CRM | Funmedia Nepal"
        description="Dedicated admin panel for managing the Zupee Nepal Influencer Tracking CRM."
        canonicalPath="/crm-admin"
        noindex
      />

      {/* Dedicated CRM Admin Header */}
      <section className="bg-[#0D0A1A] pt-28 pb-12 text-white sm:pt-32 lg:pt-36 lg:pb-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#F5C400] uppercase">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>ZUPEE NEPAL · CRM ADMIN PANEL</span>
              </span>
              <h1 className="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                Influencer Tracking CRM
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Standalone admin workspace for managing the 30-creator roster, backup creators, approvals, cross-platform deliverables, outreach messages, and campaign payouts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/proposal/class-x"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:border-[#F5C400] hover:text-[#F5C400]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Class X Proposal</span>
              </Link>

              <button
                type="button"
                onClick={scrollToMessageGenerator}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#F5C400]/50 bg-[#4C2BBF] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#F5C400] hover:text-[#0D0A1A]"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                <span>Message Generator</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#F5C400] px-5 py-2.5 text-xs font-bold tracking-wider text-[#0D0A1A] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-white"
              >
                {pdfSaved ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>PDF Downloaded</span>
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Download Roster PDF
                      {liveRecords.length > 0
                        ? ` (${liveRecords.length})`
                        : ` (${CURATED_NEPAL_ROSTER.length + CURATED_NEPAL_BACKUP_ROSTER.length})`}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleLockCrmAdmin}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:border-[#F5C400] hover:text-[#F5C400]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Lock &amp; Exit CRM</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <ZupeeInfluencerCrm
        onRecordsChange={setLiveRecords}
        onSelectForMessage={handleSelectForMessage}
      />

      <OutreachMessageGenerator
        records={liveRecords}
        selectedRecord={selectedMessageRecord}
        onClearSelected={() => setSelectedMessageRecord(null)}
      />
    </>
  );
}
