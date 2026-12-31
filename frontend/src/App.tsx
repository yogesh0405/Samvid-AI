/**
 * Samvid AI — Root Application Component
 * Orchestrates the full document analysis workflow.
 */
import React, { useState, useEffect, useMemo } from 'react';
import UploadArea from './components/Upload/UploadArea';
import AnalysisDashboard from './components/Results/AnalysisDashboard';
import TranslationPanel from './components/Translation/TranslationPanel';
import VoicePanel from './components/Voice/VoicePanel';
import ProcessingStepper from './components/Layout/ProcessingStepper';
import { useDocumentPipeline, useTranslation, useVoice, useDocumentDelete } from './hooks';
import { LanguageCode } from './types';
import { DOCUMENT_TYPE_OPTIONS, getRiskConfig, getStatusLabel } from './utils';
import FloatingChat from './components/Chat/FloatingChat';
import ToolsPage from './pages/ToolsPage';
import CourtDateTracker from './pages/CourtDateTracker';
import IPCSectionExplainer from './pages/IPCSectionExplainer';
import LegalDocGenerator from './pages/LegalDocGenerator';
import LawyerFinder from './pages/LawyerFinder';
import FeaturesHub from './components/Features/FeaturesHub';
import DocumentComparison from './pages/DocumentComparison';
import SharedReport from './pages/SharedReport';
import {
  AppShell,
  Button,
  Card,
  CheckIcon,
  Modal,
  NavKey,
  SearchBar,
  StateView,
  StatusChip,
  StatusTone,
  TrashIcon,
} from './components/ui';

export default function App() {
  const { state: pipeline, processDocument, reset } = useDocumentPipeline();
  const {
    translate,
    translatedContent,
    activeLanguage,
    isLoading: isTranslating,
    error: translateError,
  } = useTranslation(pipeline.documentId);
  const {
    generateAudio,
    voiceRecord,
    isLoading: isGeneratingVoice,
    error: voiceError,
  } = useVoice(pipeline.documentId);
  const { deleteDoc, isDeleting } = useDocumentDelete();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activePage, setActivePage] = useState<string | null>(null);
  const [sharedReportToken, setSharedReportToken] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('');
  const [chatOpen, setChatOpen] = useState(false);

  // Check for shared report link on mount
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/\/shared\/([a-f0-9]+)/);
    if (match && match[1]) {
      setSharedReportToken(match[1]);
    }
  }, []);

  const handleDelete = async () => {
    if (pipeline.documentId) {
      await deleteDoc(pipeline.documentId);
    }
    setShowDeleteConfirm(false);
    setActivePage(null);
    setSearchQuery('');
    reset();
  };

  const handleReset = () => {
    setActivePage(null);
    setSearchQuery('');
    setChatOpen(false);
    reset();
  };

  const isProcessing = [
    'uploading',
    'ocr_processing',
    'analyzing',
    'uploaded',
    'ocr_complete',
    'pending',
  ].includes(pipeline.status);
  const isComplete = pipeline.status === 'completed';
  const isFailed = pipeline.status === 'failed';

  const filteredDocTypes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DOCUMENT_TYPE_OPTIONS;
    return DOCUMENT_TYPE_OPTIONS.filter((opt) => opt.toLowerCase().includes(q));
  }, [searchQuery]);

  const activeNav: NavKey = (activePage as NavKey) || 'home';

  const handleNavigate = (key: NavKey) => {
    if (key === 'home') {
      setActivePage(null);
    } else {
      setActivePage(key);
    }
  };

  const documentStatus: { tone: StatusTone; label: string } | undefined =
    isComplete && pipeline.results?.analysis
      ? {
          tone: getRiskConfig(pipeline.results.analysis.overall_risk_level).tone,
          label: getRiskConfig(pipeline.results.analysis.overall_risk_level).label,
        }
      : isProcessing
      ? { tone: 'pending', label: getStatusLabel(pipeline.status) }
      : isFailed
      ? { tone: 'critical', label: 'Failed' }
      : undefined;

  const formattedToday = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  // Standalone Shared Report route
  if (sharedReportToken) {
    return <SharedReport shareToken={sharedReportToken} />;
  }

  return (
    <>
      <AppShell
        activeNav={activeNav}
        onNavigate={handleNavigate}
        hasDocument={isComplete}
        documentName={pipeline.results?.metadata?.file_name}
        documentStatus={documentStatus}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onAiAction={isComplete ? () => setChatOpen((prev) => !prev) : undefined}
        onNewDocument={isComplete || isFailed ? handleReset : undefined}
        onDeleteDocument={isComplete ? () => setShowDeleteConfirm(true) : undefined}
      >
        {/* ── Sub-pages (accessible directly or after document analysis) ── */}
        {activePage === 'court' && (
          <CourtDateTracker documentId={pipeline.documentId || ''} onBack={() => setActivePage(null)} />
        )}
        {activePage === 'ipc' && (
          <IPCSectionExplainer documentId={pipeline.documentId || ''} onBack={() => setActivePage(null)} />
        )}
        {activePage === 'docgen' && (
          <LegalDocGenerator documentId={pipeline.documentId || ''} onBack={() => setActivePage(null)} />
        )}
        {activePage === 'lawyer' && (
          <LawyerFinder documentId={pipeline.documentId || ''} onBack={() => setActivePage(null)} />
        )}
        {activePage === 'compare' && (
          <DocumentComparison documentId={pipeline.documentId || ''} onBack={() => setActivePage(null)} />
        )}
        {activePage === 'tools' && (
          <ToolsPage
            documentId={pipeline.documentId || ''}
            documentName={pipeline.results?.metadata?.file_name}
            onBack={() => setActivePage(null)}
          />
        )}

        {/* ── Home Workspace: Idle / Processing / Failed ── */}
        {!isComplete && !activePage && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Editorial Workspace Header (Reference 1 style) */}
            <header style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {formattedToday}
              </div>

              <h1
                className="font-display"
                style={{
                  fontSize: 'clamp(30px, 4.2vw, 42px)',
                  lineHeight: 1.08,
                  maxWidth: '640px',
                }}
              >
                Everything You Need to Review Your Document
              </h1>

              {/* Mobile search bar (desktop/tablet uses topbar search) */}
              <div className="mobile-search-slot" style={{ marginTop: '8px' }}>
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search document types…"
                  ariaLabel="Search supported document types"
                />
              </div>
            </header>

            {/* Two-column desktop dashboard layout */}
            <div className="grid-dashboard">
              {/* Main Column: Upload Intake + What Gets Extracted */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
                {isProcessing && (
                  <ProcessingStepper
                    status={pipeline.status}
                    statusMessage={pipeline.statusMessage}
                  />
                )}

                {isFailed && (
                  <StateView
                    variant="error"
                    title="Processing failed"
                    description={
                      pipeline.error || 'An unexpected error occurred while reading your document.'
                    }
                    actionLabel="Try Again"
                    onAction={handleReset}
                  />
                )}

                <Card padding="lg" style={{ boxShadow: 'var(--shadow-sm)' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      marginBottom: '16px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <h2
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontWeight: 700,
                          fontSize: '17px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        Upload Legal Document
                      </h2>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Plain-language summary, risk review, deadlines, and regional translations
                      </p>
                    </div>

                    {selectedDocType && (
                      <StatusChip
                        tone="pending"
                        label={selectedDocType}
                        size="sm"
                        icon={<CheckIcon size={12} />}
                      />
                    )}
                  </div>

                  <UploadArea
                    onSubmit={processDocument}
                    isProcessing={isProcessing}
                    uploadProgress={pipeline.uploadProgress}
                    statusMessage={pipeline.statusMessage}
                    error={pipeline.error}
                    selectedDocumentType={selectedDocType}
                  />
                </Card>

                {/* Concise Pipeline Specification Ledger */}
                <section aria-labelledby="analysis-scope-heading">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                    }}
                  >
                    <h2
                      id="analysis-scope-heading"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 700,
                        fontSize: '14.5px',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Included in Every Review
                    </h2>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                      Auto-deleted in 24h
                    </span>
                  </div>

                  <Card padding="none" style={{ overflow: 'hidden' }}>
                    {REVIEW_OUTPUTS.map((item, idx) => (
                      <div
                        key={item.title}
                        style={{
                          padding: '13px 18px',
                          borderBottom:
                            idx < REVIEW_OUTPUTS.length - 1
                              ? '1px solid var(--border-default)'
                              : 'none',
                          display: 'flex',
                          alignItems: 'baseline',
                          justifyContent: 'space-between',
                          gap: '16px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {item.detail}
                        </div>
                      </div>
                    ))}
                  </Card>
                </section>

                {/* Quick Access to Standalone Legal Tools */}
                <section aria-labelledby="quick-tools-heading">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '10px',
                    }}
                  >
                    <h2
                      id="quick-tools-heading"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 700,
                        fontSize: '14.5px',
                        color: 'var(--text-primary)',
                      }}
                    >
                      Legal Workbench Modules
                    </h2>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                      Direct access
                    </span>
                  </div>

                  <div className="grid-cards-2">
                    {[
                      { key: 'ipc', title: 'IPC / CrPC Reference', desc: 'Search criminal sections & punishments' },
                      { key: 'lawyer', title: 'Advocate Directory', desc: 'Browse verified lawyers & free legal aid' },
                      { key: 'docgen', title: 'Draft Legal Letters', desc: 'Bail, reply notice & objection templates' },
                      { key: 'compare', title: 'Redline Comparison', desc: 'Compare two document versions line by line' },
                    ].map((mod) => (
                      <Card
                        key={mod.key}
                        interactive
                        padding="md"
                        role="button"
                        tabIndex={0}
                        onClick={() => setActivePage(mod.key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActivePage(mod.key);
                          }
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '14.5px', marginBottom: '3px' }}>
                          {mod.title}
                        </div>
                        <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                          {mod.desc}
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column: Interactive Document Category Selector */}
              <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
                <Card padding="none" style={{ overflow: 'hidden' }}>
                  <div
                    style={{
                      padding: '15px 18px',
                      borderBottom: '1px solid var(--border-default)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <h2
                        style={{
                          fontFamily: 'var(--font-sans)',
                          fontWeight: 700,
                          fontSize: '15px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        Document Category
                      </h2>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        Optional · helps focus clause detection
                      </p>
                    </div>
                    {selectedDocType && (
                      <button
                        type="button"
                        onClick={() => setSelectedDocType('')}
                        style={{
                          background: 'none',
                          border: 'none',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                        }}
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {filteredDocTypes.length === 0 ? (
                    <div style={{ padding: '18px', fontSize: '13px', color: 'var(--text-muted)' }}>
                      No document categories match “{searchQuery}”.
                    </div>
                  ) : (
                    <div>
                      {filteredDocTypes.map((opt, idx) => {
                        const isSelected = selectedDocType === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedDocType((prev) => (prev === opt ? '' : opt))
                            }
                            aria-pressed={isSelected}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '11px 18px',
                              border: 'none',
                              borderBottom:
                                idx < filteredDocTypes.length - 1
                                  ? '1px solid var(--border-default)'
                                  : 'none',
                              backgroundColor: isSelected ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                              fontSize: '13.5px',
                              fontWeight: isSelected ? 700 : 500,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              minHeight: '42px',
                            }}
                          >
                            <span className="truncate-1">{opt}</span>
                            {isSelected && (
                              <span style={{ color: 'var(--text-primary)', display: 'inline-flex', flexShrink: 0 }}>
                                <CheckIcon size={15} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </aside>
            </div>
          </div>
        )}

        {/* ── Completed Analysis Dashboard ── */}
        {isComplete && pipeline.results && !activePage && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top document summary header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ minWidth: 0, flex: '1 1 260px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  {pipeline.results.analysis?.document_type_detected || 'Document Review'}
                </div>
                <h1
                  className="font-display wrap-anywhere"
                  style={{ fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.15 }}
                >
                  {pipeline.results.metadata?.file_name || 'Analyzed Document'}
                </h1>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Button
                  variant="ai"
                  size="sm"
                  onClick={() => setChatOpen(true)}
                  disabled={pipeline.results.analysis?.is_legal_document === false}
                >
                  Ask AI
                </Button>
                <Button variant="outline" size="sm" onClick={() => setActivePage('tools')}>
                  Tools & Report
                </Button>
              </div>
            </div>

            {/* Mobile search bar for filtering analysis */}
            <div className="mobile-search-slot">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onAiAction={() => setChatOpen(true)}
                aiLabel="AI Mode"
                placeholder="Search clauses, risks, or dates…"
                ariaLabel="Search document analysis"
              />
            </div>

            {/* Two-column desktop dashboard: Main Analysis + Right Language/Voice rail */}
            <div className="grid-dashboard">
              <div style={{ minWidth: 0 }}>
                <AnalysisDashboard
                  results={pipeline.results}
                  translatedContent={translatedContent}
                  searchQuery={searchQuery}
                />
                <FeaturesHub
                  documentId={pipeline.documentId || ''}
                  documentType={pipeline.results?.analysis?.document_type_detected}
                  onOpenTools={() => setActivePage('tools')}
                  onOpenCourtTracker={() => setActivePage('court')}
                  onOpenIPC={() => setActivePage('ipc')}
                  onOpenDocGen={() => setActivePage('docgen')}
                  onOpenLawyerFinder={() => setActivePage('lawyer')}
                  onOpenComparison={() => setActivePage('compare')}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
                <TranslationPanel
                  documentId={pipeline.documentId}
                  activeLanguage={activeLanguage}
                  translatedContent={translatedContent}
                  isLoading={isTranslating}
                  error={translateError}
                  onLanguageSelect={(code: LanguageCode) => translate(code)}
                />
                <VoicePanel
                  documentId={pipeline.documentId}
                  activeLanguage={activeLanguage}
                  voiceRecord={voiceRecord}
                  isLoading={isGeneratingVoice}
                  error={voiceError}
                  onGenerate={generateAudio}
                />
              </div>
            </div>

            <FloatingChat
              documentId={pipeline.documentId || ''}
              externalOpen={chatOpen}
              onExternalOpenChange={setChatOpen}
            />
          </div>
        )}

        {/* Footer disclaimer */}
        <footer
          style={{
            borderTop: '1px solid var(--border-default)',
            padding: '18px 72px 8px 0',
            marginTop: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            color: 'var(--text-secondary)',
            fontSize: '12px',
            lineHeight: 1.6,
          }}
        >
          <span>
            Informational legal literacy only — consult a qualified advocate for legal decisions.
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            Documents auto-deleted after 24 hours
          </span>
        </footer>
      </AppShell>

      {/* Delete Confirmation Modal */}
      <Modal
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Document?"
        description="This permanently deletes your document and all associated analysis, translations, and generated audio from our servers."
        icon={<TrashIcon size={20} />}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={isDeleting} onClick={handleDelete}>
              {isDeleting ? 'Deleting…' : 'Yes, Delete'}
            </Button>
          </>
        }
      />

      <style>{`
        .mobile-search-slot {
          display: block;
        }
        @media (min-width: 768px) {
          .mobile-search-slot {
            display: none;
          }
        }
      `}</style>
    </>
  );
}

const REVIEW_OUTPUTS = [
  {
    title: 'Plain-language summary',
    detail: 'Key clauses, parties, and payment terms',
  },
  {
    title: 'Risk & penalty assessment',
    detail: 'Flagged clauses with practical recommendations',
  },
  {
    title: 'Obligations & deadlines',
    detail: 'Dates exportable to Google Calendar',
  },
  {
    title: '11 Indian languages & audio',
    detail: 'Written translation and spoken playback',
  },
];
