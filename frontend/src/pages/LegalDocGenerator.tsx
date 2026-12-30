/**
 * Samvid AI — Legal Document Generator
 * Drafts bail applications, reply notices, objection letters, and complaints in a print-ready folio.
 */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ArrowLeftIcon,
  Button,
  Card,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  Input,
  StateView,
  StatusChip,
} from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface LegalDocGeneratorProps {
  documentId: string;
  onBack: () => void;
}

const TEMPLATES = [
  {
    id: 'bail_application',
    title: 'Bail Application',
    description: 'Draft a formal bail application based on warrant and case details.',
    category: 'Criminal',
    sections: ['Court Heading', 'Prayer for Bail', 'Grounds & Roots', 'Verification'],
  },
  {
    id: 'reply_notice',
    title: 'Reply Notice',
    description: 'Draft a formal reply responding to a legal notice or summons.',
    category: 'Notice',
    sections: ['Acknowledgment', 'Pointwise Denial', 'Evidence Request', 'Closing'],
  },
  {
    id: 'objection_letter',
    title: 'Objection Letter',
    description: 'Draft an objection letter addressing unfair or risky clauses.',
    category: 'Contract',
    sections: ['Clause Citations', 'Proposed Amendments', 'Response Window'],
  },
  {
    id: 'legal_complaint',
    title: 'Legal Complaint Draft',
    description: 'Draft a formal complaint letter to the appropriate authority.',
    category: 'Complaint',
    sections: ['Statement of Facts', 'Grievances', 'Relief Sought', 'Enclosures'],
  },
];

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*\*(.+?)\*\*\*/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/`{1,3}([^`]*)`{1,3}/g, '$1')
    .replace(/_{1,2}(.+?)_{1,2}/g, '$1')
    .trim();
}

export default function LegalDocGenerator({ documentId, onBack }: LegalDocGeneratorProps) {
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(Boolean(documentId));
  const [generating, setGenerating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [generatedDoc, setGeneratedDoc] = useState('');
  const [userName, setUserName] = useState('');
  const [userAddress, setUserAddress] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!documentId) {
      setLoading(false);
      return;
    }
    axios
      .get(`${BASE_URL}/documents/${documentId}/results`)
      .then((res) => setAnalysis(res.data.data?.analysis))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [documentId]);

  const buildPrompt = (templateId: string, docAnalysis: any, name: string, address: string) => {
    const docType = docAnalysis?.document_type_detected || 'legal document';
    const summary = docAnalysis?.plain_language_summary || '';
    const risks = (docAnalysis?.risks || [])
      .map((r: any) => r.clauseText || r.clause_text)
      .join(', ');

    const PLAIN_TEXT_INSTRUCTION =
      'IMPORTANT: Write in plain text only. Do NOT use asterisks, markdown, bold formatting, hashtags, or any special characters for formatting. Use only plain English with proper line breaks and spacing. Write as if typing a formal letter on a typewriter.\n\n';

    const templates: Record<string, string> = {
      bail_application: `${PLAIN_TEXT_INSTRUCTION}Generate a formal bail application in India for the following case. Write it as a complete, ready-to-use document in plain English that a lawyer can review.
Document type: ${docType}
Case summary: ${summary}
Applicant name: ${name || '[APPLICANT NAME]'}
Address: ${address || '[ADDRESS]'}
Include: court address, prayer for bail, grounds for bail (first time offender, cooperation with investigation, roots in society, no flight risk), verification statement.`,

      reply_notice: `${PLAIN_TEXT_INSTRUCTION}Generate a formal reply notice/letter in response to this legal document. Write as a complete ready-to-use letter.
Document type: ${docType}
Summary: ${summary}
Sender name: ${name || '[YOUR NAME]'}
Address: ${address || '[YOUR ADDRESS]'}
Include: acknowledgment of receipt, denial of allegations, request for evidence, warning of legal action if harassment continues, professional closing.`,

      objection_letter: `${PLAIN_TEXT_INSTRUCTION}Generate a formal objection letter highlighting unfair clauses in this document. Write as a complete ready-to-use letter.
Document type: ${docType}
Summary: ${summary}
Problematic clauses: ${risks}
Your name: ${name || '[YOUR NAME]'}
Address: ${address || '[YOUR ADDRESS]'}
Include: specific objections to each unfair clause, proposed amendments, deadline for response, legal consequences of non-response.`,

      legal_complaint: `${PLAIN_TEXT_INSTRUCTION}Generate a formal complaint letter to the appropriate authority regarding this legal matter. Write as a complete ready-to-use document.
Document type: ${docType}
Summary: ${summary}
Complainant: ${name || '[YOUR NAME]'}
Address: ${address || '[YOUR ADDRESS]'}
Include: facts of the matter, specific grievances, relief sought, supporting documents list, prayer to authority.`,
    };

    return templates[templateId] || '';
  };

  const generateDocument = async (templateId: string) => {
    if (!analysis || !documentId) return;
    setSelectedTemplate(templateId);
    setGenerating(true);
    setGeneratedDoc('');

    const prompt = buildPrompt(templateId, analysis, userName, userAddress);

    try {
      const res = await axios.post(`${BASE_URL}/documents/${documentId}/chat`, {
        question: prompt,
        sessionId: 'doc-gen-' + templateId,
        history: [],
      });
      const raw = res.data.data?.answer || '';
      setGeneratedDoc(stripMarkdown(raw));
    } catch {
      setGeneratedDoc('Failed to generate document. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const downloadDoc = () => {
    const blob = new Blob([generatedDoc], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `samvid-ai-${selectedTemplate}.txt`;
    a.click();
  };

  const copyDoc = async () => {
    await navigator.clipboard.writeText(generatedDoc);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeTemplateMeta = TEMPLATES.find((t) => t.id === selectedTemplate);
  const wordCount = generatedDoc ? generatedDoc.trim().split(/\s+/).length : 0;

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
          Legal Document Generator
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Draft structured, advocate-ready responses grounded in your analyzed document
        </p>
      </div>

      {!documentId && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '14px',
            backgroundColor: 'var(--status-pending-bg)',
            border: '1px solid var(--status-pending-border)',
            fontSize: '13.5px',
          }}
        >
          Upload and analyze a document on the Home screen first to generate a tailored draft from these templates.
        </div>
      )}

      {/* Optional Party Details */}
      <Card padding="md">
        <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>
          Party Details (Optional)
        </div>
        <div className="grid-cards-2">
          <Input
            label="Full Name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="e.g. Aarav Kulkarni"
          />
          <Input
            label="Postal Address"
            value={userAddress}
            onChange={(e) => setUserAddress(e.target.value)}
            placeholder="e.g. Pune, Maharashtra"
          />
        </div>
      </Card>

      {/* Template Grid */}
      <div className="grid-cards-2">
        {TEMPLATES.map((t) => {
          const isSelected = selectedTemplate === t.id;
          const disabled = generating || loading || !analysis;
          return (
            <Card
              key={t.id}
              interactive={!disabled}
              padding="md"
              style={{
                borderColor: isSelected ? 'var(--text-primary)' : 'var(--border-default)',
                opacity: generating && !isSelected ? 0.55 : 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginBottom: '6px',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '15.5px' }}>{t.title}</div>
                  <StatusChip tone="onHold" label={t.category} size="sm" />
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '10px' }}>
                  {t.description}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {t.sections.map((sec) => (
                    <span
                      key={sec}
                      style={{
                        fontSize: '11.5px',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-default)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              </div>

              <Button
                variant={isSelected ? 'primary' : 'outline'}
                size="sm"
                loading={isSelected && generating}
                disabled={disabled}
                onClick={() => generateDocument(t.id)}
              >
                {isSelected && generating ? 'Drafting Folio…' : `Generate ${t.title}`}
              </Button>
            </Card>
          );
        })}
      </div>

      {loading && <StateView variant="loading" title="Loading analysis context…" />}

      {generatedDoc && (
        <Card padding="none" style={{ overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          {/* Toolbar */}
          <div
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-canvas)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px' }}>
                {activeTemplateMeta?.title || 'Generated Draft'}
              </div>
              <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {wordCount} words · Plain-text legal folio
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button
                variant={copied ? 'primary' : 'outline'}
                size="sm"
                onClick={copyDoc}
                leftIcon={copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              >
                {copied ? 'Copied' : 'Copy'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                Print Draft
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={downloadDoc}
                leftIcon={<DownloadIcon size={14} />}
              >
                Download .txt
              </Button>
            </div>
          </div>

          {/* Paper Folio Sheet */}
          <div style={{ padding: '24px', backgroundColor: 'var(--bg-subtle)' }}>
            <div
              style={{
                maxWidth: '760px',
                margin: '0 auto',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-default)',
                borderRadius: '12px',
                padding: '28px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div
                style={{
                  paddingBottom: '14px',
                  marginBottom: '18px',
                  borderBottom: '2px solid var(--text-primary)',
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <span className="font-display" style={{ fontSize: '20px' }}>
                  {activeTemplateMeta?.title || 'Legal Draft'}
                </span>
                <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Draft for Advocate Review
                </span>
              </div>

              <pre
                className="wrap-anywhere"
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  lineHeight: 1.85,
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {generatedDoc}
              </pre>
            </div>
          </div>

          <div
            style={{
              padding: '12px 18px',
              backgroundColor: 'var(--status-pending-bg)',
              borderTop: '1px solid var(--status-pending-border)',
              fontSize: '12.5px',
              color: 'var(--text-primary)',
            }}
          >
            <strong>Disclaimer:</strong> This is an AI-generated draft for reference only. Have a qualified advocate review it before submitting to any court or authority.
          </div>
        </Card>
      )}
    </div>
  );
}
