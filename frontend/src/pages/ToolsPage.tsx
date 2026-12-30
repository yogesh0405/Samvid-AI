/**
 * Samvid AI — Document Tools Page
 * Checklist, Legal Dictionary, and Save & Share Report.
 */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  Button,
  Card,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  FilterChip,
  SearchBar,
  ShareIcon,
  StateView,
  StatusChip,
  StatusTone,
} from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface ToolsPageProps {
  documentId: string;
  documentName?: string;
  onBack: () => void;
}

const PRIORITY_TONE: Record<string, { tone: StatusTone; label: string }> = {
  high: { tone: 'critical', label: 'High' },
  medium: { tone: 'pending', label: 'Medium' },
  low: { tone: 'closed', label: 'Low' },
};

const CATEGORIES = ['Immediate', 'Before Signing', 'Future Reminders', 'Questions to Ask'];

// ── Checklist ──────────────────────────────────────────────────────────────
const ChecklistSection: React.FC<{ documentId: string }> = ({ documentId }) => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchChecklist = async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/documents/${documentId}/checklist`);
      setItems(res.data.data?.items || []);
    } catch {
      // handled gracefully by empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChecklist();
  }, [documentId]);

  const generate = async () => {
    if (!documentId) return;
    setGenerating(true);
    try {
      const res = await axios.post(`${BASE_URL}/documents/${documentId}/checklist/generate`);
      setItems(res.data.data?.items || []);
    } catch {
      // keep existing items
    } finally {
      setGenerating(false);
    }
  };

  const toggle = async (itemId: string, completed: boolean) => {
    setItems((prev) => prev.map((i) => (i.itemId === itemId ? { ...i, completed } : i)));
    if (!documentId) return;
    try {
      await axios.patch(`${BASE_URL}/documents/${documentId}/checklist/${itemId}`, { completed });
    } catch {
      // optimistic UI preserved
    }
  };

  const done = items.filter((i) => i.completed).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '18px' }}>
            Action Checklist
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Personalized steps derived from your uploaded document
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          loading={generating}
          disabled={!documentId || generating}
          onClick={generate}
        >
          {generating
            ? 'Generating…'
            : items.length > 0
            ? 'Regenerate Checklist'
            : 'Generate Checklist'}
        </Button>
      </div>

      {items.length > 0 && (
        <Card padding="md">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600 }}>
              {done} of {items.length} completed
            </span>
            <span
              className="tabular-nums"
              style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 700 }}
            >
              {Math.round((done / items.length) * 100)}%
            </span>
          </div>
          <div
            style={{
              height: '6px',
              backgroundColor: 'var(--bg-subtle)',
              borderRadius: 'var(--radius-pill)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                backgroundColor: 'var(--status-closed)',
                borderRadius: 'var(--radius-pill)',
                width: `${(done / items.length) * 100}%`,
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        </Card>
      )}

      {loading && (
        <StateView variant="loading" title="Loading checklist…" />
      )}

      {items.length === 0 && !loading && (
        <StateView
          variant="empty"
          title={documentId ? 'No checklist generated yet' : 'Upload a document to generate a checklist'}
          description={
            documentId
              ? 'Click "Generate Checklist" above to build your action items.'
              : 'Once a document is analyzed, your personalized action plan will appear here.'
          }
        />
      )}

      {CATEGORIES.map((cat) => {
        const catItems = items.filter((i) => i.category === cat);
        if (!catItems.length) return null;

        return (
          <div key={cat}>
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: 700,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: '10px',
              }}
            >
              {cat}
            </div>
            <Card padding="none" style={{ overflow: 'hidden' }}>
              {catItems.map((item, idx) => {
                const p = PRIORITY_TONE[item.priority] || PRIORITY_TONE.medium;
                return (
                  <label
                    key={item.itemId}
                    style={{
                      display: 'flex',
                      gap: '14px',
                      padding: '14px 18px',
                      borderBottom:
                        idx < catItems.length - 1 ? '1px solid var(--border-default)' : 'none',
                      opacity: item.completed ? 0.58 : 1,
                      cursor: 'pointer',
                      alignItems: 'flex-start',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(item.completed)}
                      onChange={(e) => toggle(item.itemId, e.target.checked)}
                      style={{
                        marginTop: '3px',
                        width: '18px',
                        height: '18px',
                        cursor: 'pointer',
                        accentColor: 'var(--text-primary)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '4px',
                        }}
                      >
                        <span
                          className="wrap-anywhere"
                          style={{
                            fontSize: '14.5px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            textDecoration: item.completed ? 'line-through' : 'none',
                          }}
                        >
                          {item.title}
                        </span>
                        <StatusChip tone={p.tone} label={p.label} size="sm" />
                      </div>
                      <div
                        className="wrap-anywhere"
                        style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55 }}
                      >
                        {item.description}
                      </div>
                      {item.dueDate && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-primary)',
                            marginTop: '6px',
                            fontWeight: 600,
                          }}
                        >
                          Due: {item.dueDate}
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </Card>
          </div>
        );
      })}
    </div>
  );
};

// ── Dictionary ─────────────────────────────────────────────────────────────
const DictionarySection: React.FC<{ documentId: string }> = ({ documentId }) => {
  const [terms, setTerms] = useState<any[]>([]);
  const [loading, setLoading] = useState(Boolean(documentId));
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!documentId) {
      setLoading(false);
      return;
    }
    axios
      .get(`${BASE_URL}/documents/${documentId}/dictionary`)
      .then((res) => setTerms(res.data.data?.terms || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [documentId]);

  const filtered = terms.filter(
    (t) =>
      t.term.toLowerCase().includes(search.toLowerCase()) ||
      t.simpleMeaning.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '18px' }}>
          Legal Dictionary
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Complex legal terms from your document explained in plain language
        </p>
      </div>

      {terms.length > 0 && (
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search legal terms…"
          ariaLabel="Search legal dictionary"
        />
      )}

      {loading && <StateView variant="loading" title="Loading legal terms…" />}

      {!loading && terms.length === 0 && (
        <StateView
          variant="empty"
          title={documentId ? 'No legal terms detected' : 'Upload a document to extract terms'}
          description={
            documentId
              ? 'No specialized legal terminology was extracted for this document.'
              : 'Terms and plain-language definitions from your document will appear here.'
          }
        />
      )}

      {!loading && filtered.length > 0 && (
        <Card padding="none" style={{ overflow: 'hidden' }}>
          {filtered.map((term, i) => {
            const isOpen = expanded === term.term;
            return (
              <div
                key={term.term || i}
                style={{
                  borderBottom:
                    i < filtered.length - 1 ? '1px solid var(--border-default)' : 'none',
                }}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : term.term)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '15px 18px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                      {term.term}
                    </div>
                    <div
                      className="wrap-anywhere"
                      style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}
                    >
                      {term.simpleMeaning}
                    </div>
                  </div>
                  <span
                    style={{
                      color: 'var(--text-secondary)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform var(--transition-fast)',
                      display: 'inline-flex',
                      flexShrink: 0,
                    }}
                  >
                    <ChevronDownIcon size={18} />
                  </span>
                </button>

                {isOpen && (
                  <div
                    style={{
                      padding: '0 18px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-default)',
                        borderRadius: '12px',
                        padding: '12px 14px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--text-secondary)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          marginBottom: '4px',
                        }}
                      >
                        Simple Meaning
                      </div>
                      <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                        {term.simpleMeaning}
                      </div>
                    </div>

                    {term.contextualMeaning && (
                      <div
                        style={{
                          backgroundColor: 'var(--status-active-bg)',
                          border: '1px solid var(--status-active-border)',
                          borderRadius: '12px',
                          padding: '12px 14px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginBottom: '4px',
                          }}
                        >
                          In Your Document
                        </div>
                        <div style={{ fontSize: '13.5px', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                          {term.contextualMeaning}
                        </div>
                      </div>
                    )}

                    {term.example && (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          borderRadius: '12px',
                          padding: '12px 14px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginBottom: '4px',
                          }}
                        >
                          Example
                        </div>
                        <div
                          style={{
                            fontSize: '13.5px',
                            color: 'var(--text-primary)',
                            lineHeight: 1.6,
                            fontStyle: 'italic',
                          }}
                        >
                          {term.example}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
};

// ── Report ─────────────────────────────────────────────────────────────────
const ReportSection: React.FC<{ documentId: string }> = ({ documentId }) => {
  const [generating, setGenerating] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [reportUrl, setReportUrl] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [shareExpiry, setShareExpiry] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!documentId) return;
    setGenerating(true);
    try {
      const res = await axios.post(`${BASE_URL}/documents/${documentId}/report/generate`);
      setReportUrl(res.data.data.reportUrl);
    } catch {
      // ignore
    } finally {
      setGenerating(false);
    }
  };

  const share = async () => {
    if (!documentId) return;
    setSharing(true);
    try {
      const res = await axios.post(`${BASE_URL}/documents/${documentId}/report/share`);
      setShareUrl(res.data.data.shareUrl);
      setShareExpiry(res.data.data.expiresAt);
    } catch {
      // ignore
    } finally {
      setSharing(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '18px' }}>
          Save & Share Report
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Download your full analysis or create a time-limited share link
        </p>
      </div>

      <div className="grid-cards-2">
        <Card padding="lg" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <DownloadIcon size={18} />
              <div style={{ fontWeight: 700, fontSize: '16px' }}>Download Report</div>
            </div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Full HTML report with summary, risks, legal terms, and checklist. Open in your browser and print to PDF.
            </p>
          </div>

          <div>
            <Button
              variant="primary"
              fullWidth
              loading={generating}
              disabled={!documentId || generating}
              onClick={generate}
              leftIcon={!generating ? <DownloadIcon size={16} /> : undefined}
            >
              {!documentId
                ? 'Analyze a document first'
                : generating
                ? 'Generating…'
                : reportUrl
                ? 'Regenerate Report'
                : 'Generate Report'}
            </Button>

            {reportUrl && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 14px',
                  backgroundColor: 'var(--status-closed-bg)',
                  border: '1px solid var(--status-closed-border)',
                  borderRadius: '12px',
                }}
              >
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Report ready</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(reportUrl, '_blank')}
                    rightIcon={<ArrowUpRightIcon size={14} />}
                  >
                    Open
                  </Button>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  Use Ctrl+P or ⌘P to save as PDF.
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card padding="lg" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <ShareIcon size={18} />
              <div style={{ fontWeight: 700, fontSize: '16px' }}>Share Report</div>
            </div>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Create a secure link to share with an advocate or family member. Links expire automatically after 7 days.
            </p>
          </div>

          <div>
            <Button
              variant="outline"
              fullWidth
              loading={sharing}
              disabled={!documentId || sharing || !reportUrl}
              onClick={share}
              leftIcon={!sharing ? <ShareIcon size={16} /> : undefined}
            >
              {sharing
                ? 'Creating Link…'
                : !reportUrl
                ? 'Generate report first'
                : shareUrl
                ? 'Create New Link'
                : 'Create Share Link'}
            </Button>

            {shareUrl && (
              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 14px',
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-default)',
                  borderRadius: '12px',
                }}
              >
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div
                    className="truncate-1"
                    style={{
                      flex: 1,
                      fontSize: '12px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {shareUrl}
                  </div>
                  <Button
                    variant={copied ? 'primary' : 'outline'}
                    size="sm"
                    onClick={copy}
                    leftIcon={copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
                {shareExpiry && (
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                    Expires{' '}
                    {new Date(shareExpiry).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ── Tools Page ─────────────────────────────────────────────────────────────
const ToolsPage: React.FC<ToolsPageProps> = ({ documentId, documentName, onBack }) => {
  const [activeSection, setActiveSection] = useState<'checklist' | 'dictionary' | 'report'>('checklist');
  const sections = [
    { id: 'checklist' as const, label: 'Checklist' },
    { id: 'dictionary' as const, label: 'Legal Dictionary' },
    { id: 'report' as const, label: 'Save & Share Report' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <Button variant="outline" size="sm" onClick={onBack} leftIcon={<ArrowLeftIcon size={15} />}>
          Back to Overview
        </Button>
        {documentName && (
          <span
            className="truncate-1"
            style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '320px' }}
          >
            {documentName}
          </span>
        )}
      </div>

      <div>
        <h1 className="font-display" style={{ fontSize: 'clamp(26px, 3.5vw, 34px)', lineHeight: 1.12 }}>
          Document Tools
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Checklist, legal dictionary, and downloadable report
        </p>
      </div>

      <div className="chip-scroll-row" role="tablist" aria-label="Document tools">
        {sections.map((s) => (
          <FilterChip
            key={s.id}
            role="tab"
            aria-selected={activeSection === s.id}
            active={activeSection === s.id}
            onClick={() => setActiveSection(s.id)}
          >
            {s.label}
          </FilterChip>
        ))}
      </div>

      {activeSection === 'checklist' && <ChecklistSection documentId={documentId} />}
      {activeSection === 'dictionary' && <DictionarySection documentId={documentId} />}
      {activeSection === 'report' && <ReportSection documentId={documentId} />}
    </div>
  );
};

export default ToolsPage;
