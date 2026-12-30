/**
 * Samvid AI — Document Comparison
 * Redline diff workbench: two-version upload + filterable line-numbered diff view.
 */
import React, { useState } from 'react';
import axios from 'axios';
import {
  ArrowLeftIcon,
  Button,
  Card,
  CheckCircleIcon,
  CompareIcon,
  FilterChip,
  StateView,
  UploadIcon,
} from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface DocumentComparisonProps {
  documentId: string;
  onBack: () => void;
}

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
}

function computeDiff(text1: string, text2: string): DiffLine[] {
  const lines1 = text1
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 3);
  const lines2 = text2
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 3);
  const set1 = new Set(lines1);
  const set2 = new Set(lines2);
  const result: DiffLine[] = [];
  lines1.forEach((line) => {
    result.push({ type: set2.has(line) ? 'unchanged' : 'removed', text: line });
  });
  lines2.forEach((line) => {
    if (!set1.has(line)) result.push({ type: 'added', text: line });
  });
  return result;
}

export default function DocumentComparison({ documentId, onBack }: DocumentComparisonProps) {
  const [doc1Text, setDoc1Text] = useState('');
  const [doc2Text, setDoc2Text] = useState('');
  const [doc1Name, setDoc1Name] = useState('');
  const [doc2Name, setDoc2Name] = useState('');
  const [uploading1, setUploading1] = useState(false);
  const [uploading2, setUploading2] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [diff, setDiff] = useState<DiffLine[]>([]);
  const [diffFilter, setDiffFilter] = useState<'changes' | 'added' | 'removed'>('changes');
  const [aiSummary, setAiSummary] = useState('');
  const [compared, setCompared] = useState(false);
  const [error, setError] = useState('');

  const uploadAndOCR = async (file: File, slot: 1 | 2) => {
    const setUploading = slot === 1 ? setUploading1 : setUploading2;
    const setName = slot === 1 ? setDoc1Name : setDoc2Name;
    const setText = slot === 1 ? setDoc1Text : setDoc2Text;

    setUploading(true);
    setName(file.name);
    setError('');

    try {
      const uploadRes = await axios.post(`${BASE_URL}/documents/upload`, {
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type || 'application/pdf',
      });

      const { document_id, upload_url } = uploadRes.data.data;

      await axios.put(upload_url, file, {
        headers: { 'Content-Type': file.type || 'application/pdf' },
        timeout: 60000,
      });

      await axios.post(`${BASE_URL}/documents/${document_id}/ocr`);

      const resultsRes = await axios.get(`${BASE_URL}/documents/${document_id}/results`);
      const preview = resultsRes.data.data?.ocr?.extracted_text_preview || '';

      if (!preview || preview.length < 20) {
        setError(`Could not extract text from ${file.name}. Make sure it is a readable PDF or image.`);
        setText('');
        setName('');
      } else {
        setText(preview);
      }
    } catch (e: any) {
      setError(
        `Failed to process ${file.name}: ${e?.response?.data?.error || e.message || 'Unknown error'}`
      );
      setName('');
      setText('');
    } finally {
      setUploading(false);
    }
  };

  const compare = async () => {
    if (!doc1Text || !doc2Text) return;
    setComparing(true);
    setCompared(false);
    setAiSummary('');

    const diffResult = computeDiff(doc1Text, doc2Text);
    setDiff(diffResult);

    try {
      const res = await axios.post(`${BASE_URL}/documents/${documentId}/chat`, {
        question: `I have two versions of a legal document. Compare them and tell me the KEY differences in plain language.

DOCUMENT 1 - "${doc1Name}":
${doc1Text.slice(0, 1500)}

DOCUMENT 2 - "${doc2Name}":
${doc2Text.slice(0, 1500)}

List the top differences. For each difference, say if it is FAVORABLE or UNFAVORABLE for the person signing. Keep it simple and clear.`,
        sessionId: `comparison-${Date.now()}`,
        history: [],
      });
      setAiSummary(res.data.data?.answer || 'No differences summary available.');
    } catch {
      setAiSummary('AI summary unavailable. Please review the highlighted differences below.');
    }

    setCompared(true);
    setComparing(false);
  };

  const added = diff.filter((d) => d.type === 'added').length;
  const removed = diff.filter((d) => d.type === 'removed').length;
  const unchanged = diff.filter((d) => d.type === 'unchanged').length;
  const bothReady = Boolean(doc1Text && doc2Text);

  const visibleDiff = diff.filter((d) => {
    if (diffFilter === 'added') return d.type === 'added';
    if (diffFilter === 'removed') return d.type === 'removed';
    return d.type !== 'unchanged';
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          leftIcon={<ArrowLeftIcon size={15} />}
        >
          Back to Overview
        </Button>
      </div>

      <div>
        <h1 className="font-display" style={{ fontSize: 'clamp(26px, 3.5vw, 34px)', lineHeight: 1.12 }}>
          Redline Document Comparison
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Upload an original and revised version to audit added, removed, and modified clauses
        </p>
      </div>

      {error && <StateView variant="error" title="Upload failed" description={error} />}

      <div className="grid-cards-2">
        {([1, 2] as const).map((slot) => {
          const name = slot === 1 ? doc1Name : doc2Name;
          const text = slot === 1 ? doc1Text : doc2Text;
          const uploading = slot === 1 ? uploading1 : uploading2;
          const label = slot === 1 ? 'Version A — Original' : 'Version B — Revised';

          return (
            <Card
              key={slot}
              padding="lg"
              style={{
                borderStyle: text ? 'solid' : 'dashed',
                borderColor: text ? 'var(--text-primary)' : 'var(--border-strong)',
                textAlign: 'center',
              }}
            >
              {uploading ? (
                <StateView
                  variant="loading"
                  title="Extracting text…"
                  description={`Processing ${name}`}
                />
              ) : text ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <CheckCircleIcon size={24} />
                  <div className="wrap-anywhere" style={{ fontSize: '15px', fontWeight: 700 }}>
                    {name}
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    {text.split(/\s+/).length} words extracted
                  </div>
                  <label
                    className="samvid-btn samvid-btn--outline samvid-btn--sm"
                    style={{ marginTop: '6px' }}
                  >
                    Replace file
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: 'none' }}
                      onChange={(e) => e.target.files?.[0] && uploadAndOCR(e.target.files[0], slot)}
                    />
                  </label>
                </div>
              ) : (
                <label style={{ cursor: 'pointer', display: 'block' }}>
                  <div style={{ display: 'inline-flex', marginBottom: '10px', color: 'var(--text-primary)' }}>
                    <UploadIcon size={24} />
                  </div>
                  <div style={{ fontSize: '15.5px', fontWeight: 700, marginBottom: '4px' }}>
                    {label}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                    PDF, JPG, or PNG
                  </div>
                  <span className="samvid-btn samvid-btn--outline samvid-btn--sm">
                    Select File
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    onChange={(e) => e.target.files?.[0] && uploadAndOCR(e.target.files[0], slot)}
                  />
                </label>
              )}
            </Card>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Button
          variant="primary"
          loading={comparing}
          disabled={!bothReady || comparing}
          onClick={compare}
          leftIcon={!comparing ? <CompareIcon size={16} /> : undefined}
        >
          {comparing ? 'Comparing Versions…' : 'Run Redline Comparison'}
        </Button>
      </div>

      {compared && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '12px',
            }}
          >
            {[
              { label: 'Added lines', count: added, bg: 'var(--status-closed-bg)', border: 'var(--status-closed-border)' },
              { label: 'Removed lines', count: removed, bg: 'var(--status-danger-bg)', border: 'var(--status-danger-border)' },
              { label: 'Unchanged', count: unchanged, bg: 'var(--bg-surface)', border: 'var(--border-default)' },
            ].map((s) => (
              <Card
                key={s.label}
                padding="md"
                style={{ backgroundColor: s.bg, borderColor: s.border, textAlign: 'center' }}
              >
                <div className="font-display tabular-nums" style={{ fontSize: '28px', lineHeight: 1.1 }}>
                  {s.count}
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {s.label}
                </div>
              </Card>
            ))}
          </div>

          {aiSummary && (
            <Card padding="md">
              <div style={{ fontWeight: 700, fontSize: '15.5px', marginBottom: '10px' }}>
                Summary of Key Changes
              </div>
              <div
                className="wrap-anywhere"
                style={{ fontSize: '14px', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}
              >
                {aiSummary}
              </div>
            </Card>
          )}

          <Card padding="none" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '12px 18px',
                borderBottom: '1px solid var(--border-default)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div className="chip-scroll-row" role="group" aria-label="Filter diff lines">
                <FilterChip
                  active={diffFilter === 'changes'}
                  count={added + removed}
                  onClick={() => setDiffFilter('changes')}
                  style={{ minHeight: '34px', fontSize: '12.5px' }}
                >
                  All Changes
                </FilterChip>
                <FilterChip
                  active={diffFilter === 'added'}
                  count={added}
                  onClick={() => setDiffFilter('added')}
                  style={{ minHeight: '34px', fontSize: '12.5px' }}
                >
                  Additions
                </FilterChip>
                <FilterChip
                  active={diffFilter === 'removed'}
                  count={removed}
                  onClick={() => setDiffFilter('removed')}
                  style={{ minHeight: '34px', fontSize: '12.5px' }}
                >
                  Removals
                </FilterChip>
              </div>
            </div>

            <div
              style={{
                maxHeight: '500px',
                overflowY: 'auto',
                padding: '14px 18px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12.5px',
                lineHeight: 1.75,
              }}
            >
              {visibleDiff.length === 0 ? (
                <StateView
                  variant="empty"
                  icon={<CheckCircleIcon size={22} />}
                  title="No differences in this view"
                  description="The two extracts have no matching changes for this filter."
                />
              ) : (
                visibleDiff.map((line, i) => (
                  <div
                    key={i}
                    className="wrap-anywhere"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      padding: '6px 12px',
                      marginBottom: '4px',
                      borderRadius: '8px',
                      backgroundColor:
                        line.type === 'added'
                          ? 'var(--status-closed-bg)'
                          : 'var(--status-danger-bg)',
                      borderLeft: `3px solid ${
                        line.type === 'added' ? 'var(--status-closed)' : 'var(--status-danger)'
                      }`,
                      color: 'var(--text-primary)',
                    }}
                  >
                    <span
                      className="tabular-nums"
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '11.5px',
                        minWidth: '24px',
                        userSelect: 'none',
                      }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ fontWeight: 700, flexShrink: 0 }}>
                      {line.type === 'added' ? '+' : '−'}
                    </span>
                    <span style={{ flex: 1, minWidth: 0 }}>{line.text}</span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
