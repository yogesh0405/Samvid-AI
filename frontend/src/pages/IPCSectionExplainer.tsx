/**
 * Samvid AI — IPC / CrPC Section Explainer
 * Master-detail statutory workbench: filterable section index + sticky inspector panel.
 */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  Button,
  Card,
  ChevronRightIcon,
  FilterChip,
  ScaleIcon,
  SearchBar,
  StateView,
  StatusChip,
  StatusTone,
} from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface IPCSectionExplainerProps {
  documentId: string;
  onBack: () => void;
}

const IPC_DATABASE: Record<
  string,
  { title: string; plain: string; severity: string; punishment: string }
> = {
  '153A': {
    title: 'Promoting enmity between groups',
    plain:
      'Making speeches or writing things that create hatred between different religious, racial or language groups.',
    severity: 'high',
    punishment: 'Up to 3 years imprisonment or fine or both',
  },
  '153-A': {
    title: 'Promoting enmity between groups',
    plain:
      'Making speeches or writing things that create hatred between different religious, racial or language groups.',
    severity: 'high',
    punishment: 'Up to 3 years imprisonment or fine or both',
  },
  '505': {
    title: 'Statements conducing to public mischief',
    plain:
      'Making or spreading false statements that cause fear, alarm or incite violence among the public.',
    severity: 'high',
    punishment: 'Up to 3 years imprisonment or fine or both',
  },
  '506': {
    title: 'Criminal intimidation',
    plain:
      'Threatening someone with injury to their person, reputation or property to make them do something against their will.',
    severity: 'medium',
    punishment: 'Up to 2 years imprisonment or fine or both',
  },
  '420': {
    title: 'Cheating and dishonestly inducing delivery',
    plain: 'Cheating someone and dishonestly convincing them to hand over property or money.',
    severity: 'high',
    punishment: 'Up to 7 years imprisonment and fine',
  },
  '302': {
    title: 'Murder',
    plain: 'Causing the death of a person with intention or knowledge that it will cause death.',
    severity: 'critical',
    punishment: 'Death penalty or life imprisonment and fine',
  },
  '304': {
    title: 'Culpable homicide not amounting to murder',
    plain: 'Causing death without intending murder but knowing the act is dangerous.',
    severity: 'critical',
    punishment: 'Up to 10 years imprisonment and fine',
  },
  '307': {
    title: 'Attempt to murder',
    plain: 'Attempting to kill someone with intention to cause death.',
    severity: 'critical',
    punishment: 'Up to 10 years or life imprisonment and fine',
  },
  '323': {
    title: 'Voluntarily causing hurt',
    plain: 'Intentionally causing physical pain or injury to another person.',
    severity: 'low',
    punishment: 'Up to 1 year imprisonment or fine up to Rs. 1,000 or both',
  },
  '354': {
    title: 'Assault or criminal force on woman',
    plain: 'Attacking or using force on a woman with intent to outrage her modesty.',
    severity: 'high',
    punishment: 'Up to 2 years imprisonment or fine or both',
  },
  '376': {
    title: 'Rape',
    plain: 'Sexual assault on a woman without her consent.',
    severity: 'critical',
    punishment: 'Minimum 7 years up to life imprisonment',
  },
  '379': {
    title: 'Theft',
    plain: "Taking someone's property without their consent with intent to steal.",
    severity: 'medium',
    punishment: 'Up to 3 years imprisonment or fine or both',
  },
  '395': {
    title: 'Dacoity',
    plain: 'Robbery committed by 5 or more persons together.',
    severity: 'critical',
    punishment: 'Up to 10 years imprisonment and fine',
  },
  '406': {
    title: 'Criminal breach of trust',
    plain: 'Misappropriating property entrusted to you by someone else.',
    severity: 'high',
    punishment: 'Up to 3 years imprisonment or fine or both',
  },
  '415': {
    title: 'Cheating',
    plain: 'Deceiving someone to gain property or to harm them.',
    severity: 'medium',
    punishment: 'Up to 1 year imprisonment or fine or both',
  },
  '498A': {
    title: 'Cruelty by husband or relatives',
    plain:
      'Husband or his family members subjecting a woman to cruelty — physical, mental or by harassing for dowry.',
    severity: 'high',
    punishment: 'Up to 3 years imprisonment and fine',
  },
  '376A': {
    title: 'Punishment for causing death or persistent vegetative state',
    plain: 'Sexual assault causing death or permanent vegetative state.',
    severity: 'critical',
    punishment: 'Minimum 20 years up to life imprisonment or death',
  },
  '41': {
    title: 'CrPC - When police may arrest',
    plain: 'Conditions under which police can arrest a person without a warrant.',
    severity: 'medium',
    punishment: 'N/A - Procedural provision',
  },
  '107': {
    title: 'CrPC - Security for keeping peace',
    plain: 'Magistrate can ask a person to give security/guarantee for keeping peace.',
    severity: 'low',
    punishment: 'Up to 1 year imprisonment if security not given',
  },
  '144': {
    title: 'CrPC - Immediate remedy in urgent cases',
    plain: 'Order prohibiting assembly of people in an area during emergency situations.',
    severity: 'medium',
    punishment: 'Up to 1 year imprisonment for violation',
  },
  '482': {
    title: 'CrPC - Saving of inherent powers of High Court',
    plain: 'High Court has power to prevent abuse of court process or secure justice.',
    severity: 'low',
    punishment: 'N/A - Procedural provision',
  },
};

const SEVERITY_MAP: Record<string, { tone: StatusTone; label: string; bar: string }> = {
  critical: { tone: 'critical', label: 'Critical', bar: '#C84B31' },
  high: { tone: 'pending', label: 'Serious', bar: '#E9A23B' },
  medium: { tone: 'pending', label: 'Moderate', bar: '#E9A23B' },
  low: { tone: 'closed', label: 'Minor', bar: '#4C7A5A' },
};

function extractSections(text: string): string[] {
  const patterns = [
    /[Ss]ections?\s+(\d+[-A-Za-z]*(?:\s*,\s*\d+[-A-Za-z]*)*(?:\s*and\s*\d+[-A-Za-z]*)*)/g,
    /[Ii][Pp][Cc]\s+(\d+[-A-Za-z]*)/g,
    /[Cc]r[Pp][Cc]\s+(\d+[-A-Za-z]*)/g,
    /u\/s\s+(\d+[-A-Za-z]*)/g,
    /(?:under|u\/s|U\/S)\s+(?:[Ss]ections?\s+)?(\d+[-A-Za-z]*(?:\s*,\s*\d+[-A-Za-z]*)*)/g,
  ];

  const found = new Set<string>();
  patterns.forEach((pattern) => {
    const matches = text.matchAll(pattern);
    for (const match of matches) {
      if (match[1]) {
        match[1].split(/[,\s]+and\s+|,\s*/).forEach((s) => {
          const clean = s.trim().replace(/\s+/g, '').toUpperCase();
          if (clean && /^\d/.test(clean)) found.add(clean);
        });
      }
    }
  });
  return Array.from(found);
}

const ALL_UNIQUE_KEYS = Object.keys(IPC_DATABASE).filter((k) => k !== '153-A');

export default function IPCSectionExplainer({ documentId, onBack }: IPCSectionExplainerProps) {
  const [sections, setSections] = useState<string[]>([]);
  const [loading, setLoading] = useState(Boolean(documentId));
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string | null>(ALL_UNIQUE_KEYS[0]);

  useEffect(() => {
    if (!documentId) {
      setLoading(false);
      return;
    }
    axios
      .get(`${BASE_URL}/documents/${documentId}/results`)
      .then((res) => {
        const preview = res.data.data?.ocr?.extracted_text_preview || '';
        const analysis = res.data.data?.analysis;
        const allText = preview + ' ' + JSON.stringify(analysis || '');
        const found = extractSections(allText);
        setSections(found);
        const firstValid = found.find((s) => IPC_DATABASE[s] || IPC_DATABASE[s.replace('-', '')]);
        if (firstValid) setSelectedSection(firstValid);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [documentId]);

  const detectedSections = sections.filter(
    (s) => IPC_DATABASE[s] || IPC_DATABASE[s.replace('-', '')]
  );

  const basePool =
    search.trim() || detectedSections.length === 0 ? ALL_UNIQUE_KEYS : detectedSections;

  const displaySections = basePool.filter((key) => {
    const info = IPC_DATABASE[key] || IPC_DATABASE[key.replace('-', '')];
    if (!info) return false;
    if (severityFilter !== 'all' && info.severity !== severityFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      key.toLowerCase().includes(q) ||
      info.title.toLowerCase().includes(q) ||
      info.plain.toLowerCase().includes(q)
    );
  });

  const activeKey =
    selectedSection && displaySections.includes(selectedSection)
      ? selectedSection
      : displaySections[0] || null;
  const activeInfo = activeKey
    ? IPC_DATABASE[activeKey] || IPC_DATABASE[activeKey.replace('-', '')]
    : null;
  const activeSeverity = activeInfo ? SEVERITY_MAP[activeInfo.severity] || SEVERITY_MAP.medium : null;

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
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          leftIcon={<ArrowLeftIcon size={15} />}
        >
          Back to Overview
        </Button>

        <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {displaySections.length} statutory provision{displaySections.length === 1 ? '' : 's'}
        </span>
      </div>

      <div>
        <h1 className="font-display" style={{ fontSize: 'clamp(26px, 3.5vw, 34px)', lineHeight: 1.12 }}>
          IPC / CrPC Statutory Reference
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Select any section to inspect its plain-language meaning, severity, and statutory punishment
        </p>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search by section number or topic (e.g. 420, 498A, 302)…"
        ariaLabel="Search IPC or CrPC sections"
      />

      <div className="chip-scroll-row" role="group" aria-label="Filter by severity">
        {[
          { id: 'all', label: 'All Sections', count: basePool.length },
          { id: 'critical', label: 'Critical' },
          { id: 'high', label: 'Serious' },
          { id: 'medium', label: 'Moderate' },
          { id: 'low', label: 'Minor' },
        ].map((chip) => (
          <FilterChip
            key={chip.id}
            active={severityFilter === chip.id}
            count={'count' in chip ? chip.count : undefined}
            onClick={() => setSeverityFilter(chip.id)}
          >
            {chip.label}
          </FilterChip>
        ))}
      </div>

      {!loading && detectedSections.length > 0 && !search && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '14px',
            backgroundColor: 'var(--status-active-bg)',
            border: '1px solid var(--status-active-border)',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          Detected {detectedSections.length} legal section
          {detectedSections.length > 1 ? 's' : ''} in your uploaded document.
        </div>
      )}

      {loading && <StateView variant="loading" title="Scanning document for sections…" />}

      {!loading && displaySections.length === 0 && (
        <StateView
          variant="empty"
          icon={<ScaleIcon size={22} />}
          title={`No sections matched "${search}"`}
          description="Try searching by section number such as 420, 498A, 506, or 144."
        />
      )}

      {!loading && displaySections.length > 0 && (
        <div className="grid-workbench">
          {/* Left Pane: Statutory Index */}
          <Card padding="none" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '12px 18px',
                borderBottom: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-canvas)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11.5px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Provision</span>
              <span>Classification</span>
            </div>

            {displaySections.map((sectionNum, idx) => {
              const key = sectionNum.replace('-', '');
              const info = IPC_DATABASE[sectionNum] || IPC_DATABASE[key];
              if (!info) return null;
              const sev = SEVERITY_MAP[info.severity] || SEVERITY_MAP.medium;
              const isSelected = activeKey === sectionNum;
              const isCrpc = info.title.startsWith('CrPC');

              return (
                <div
                  key={sectionNum}
                  style={{
                    borderBottom:
                      idx < displaySections.length - 1 ? '1px solid var(--border-default)' : 'none',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSection(sectionNum)}
                    aria-pressed={isSelected}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '14px 18px',
                      backgroundColor: isSelected ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                      border: 'none',
                      borderLeft: `3px solid ${isSelected ? 'var(--text-primary)' : 'transparent'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      transition: 'background-color var(--transition-fast)',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span
                          className="tabular-nums"
                          style={{
                            fontWeight: 700,
                            fontSize: '14.5px',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {isCrpc ? `CrPC §${sectionNum}` : `IPC §${sectionNum}`}
                        </span>
                        <span
                          className="wrap-anywhere"
                          style={{ fontSize: '13.5px', color: 'var(--text-secondary)' }}
                        >
                          {info.title.replace(/^CrPC\s*-\s*/i, '')}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <StatusChip tone={sev.tone} label={sev.label} size="sm" />
                      <span
                        className="desktop-only-chevron"
                        style={{ color: 'var(--text-secondary)', display: 'inline-flex' }}
                      >
                        <ChevronRightIcon size={16} />
                      </span>
                    </div>
                  </button>

                  {/* Mobile/Tablet inline detail view under selected row */}
                  {isSelected && (
                    <div
                      className="mobile-inline-inspector"
                      style={{
                        padding: '14px 18px 18px',
                        backgroundColor: 'var(--bg-canvas)',
                        borderTop: '1px solid var(--border-default)',
                      }}
                    >
                      <p style={{ fontSize: '13.5px', lineHeight: 1.6, marginBottom: '10px' }}>
                        {info.plain}
                      </p>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          marginBottom: '10px',
                        }}
                      >
                        Punishment: {info.punishment}
                      </div>
                      <a
                        href={`https://devgan.in/ipc/section_${sectionNum.replace('-', '')}.php`}
                        target="_blank"
                        rel="noreferrer"
                        className="samvid-btn samvid-btn--outline samvid-btn--sm"
                      >
                        <span>Read full section text</span>
                        <ArrowUpRightIcon size={14} />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </Card>

          {/* Right Pane: Sticky Desktop Statutory Inspector */}
          {activeKey && activeInfo && activeSeverity && (
            <aside className="workbench-inspector desktop-only-inspector">
              <Card padding="lg" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px',
                    paddingBottom: '16px',
                    borderBottom: '1px solid var(--border-default)',
                    marginBottom: '18px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.07em',
                        color: 'var(--text-secondary)',
                        marginBottom: '4px',
                      }}
                    >
                      {activeInfo.title.startsWith('CrPC')
                        ? 'Code of Criminal Procedure'
                        : 'Indian Penal Code'}
                    </div>
                    <h2 className="font-display" style={{ fontSize: '28px', lineHeight: 1.1 }}>
                      Section {activeKey}
                    </h2>
                  </div>

                  <StatusChip
                    tone={activeSeverity.tone}
                    label={activeSeverity.label}
                    size="md"
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--text-secondary)',
                        marginBottom: '4px',
                      }}
                    >
                      Statutory Heading
                    </div>
                    <div style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {activeInfo.title.replace(/^CrPC\s*-\s*/i, '')}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-default)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--text-secondary)',
                        marginBottom: '6px',
                      }}
                    >
                      Plain-Language Explanation
                    </div>
                    <p style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.65 }}>
                      {activeInfo.plain}
                    </p>
                  </div>

                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '14px',
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-default)',
                      borderLeft: `4px solid ${activeSeverity.bar}`,
                    }}
                  >
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: 'var(--text-secondary)',
                        marginBottom: '6px',
                      }}
                    >
                      Prescribed Punishment / Scope
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {activeInfo.punishment}
                    </div>
                  </div>

                  <div style={{ paddingTop: '4px' }}>
                    <a
                      href={`https://devgan.in/ipc/section_${activeKey.replace('-', '')}.php`}
                      target="_blank"
                      rel="noreferrer"
                      className="samvid-btn samvid-btn--primary"
                      style={{ width: '100%' }}
                    >
                      <span>Read Full Statutory Text</span>
                      <ArrowUpRightIcon size={16} />
                    </a>
                  </div>
                </div>
              </Card>
            </aside>
          )}
        </div>
      )}

      <style>{`
        .desktop-only-inspector,
        .desktop-only-chevron {
          display: none !important;
        }
        .mobile-inline-inspector {
          display: block;
        }
        @media (min-width: 1024px) {
          .desktop-only-inspector {
            display: block !important;
          }
          .desktop-only-chevron {
            display: inline-flex !important;
          }
          .mobile-inline-inspector {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
