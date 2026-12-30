/**
 * Samvid AI — Analysis Dashboard
 * Displays document overview stats, risk severity breakdown, and tabbed plain-language breakdown.
 */
import React, { useState, useMemo } from 'react';
import { DocumentResults, RiskLevel, TranslatedContent } from '../../types';
import { getRiskConfig, formatDate } from '../../utils';
import {
  Card,
  CaseCard,
  CheckCircleIcon,
  FilterChip,
  ScaleIcon,
  StateView,
  StatusChip,
} from '../ui';

interface AnalysisDashboardProps {
  results: DocumentResults;
  translatedContent: TranslatedContent | null;
  searchQuery?: string;
}

const RiskBadge: React.FC<{ level: RiskLevel; size?: 'sm' | 'md' }> = ({ level, size = 'md' }) => {
  const config = getRiskConfig(level);
  return <StatusChip tone={config.tone} label={config.label} size={size} />;
};

const SectionHeader: React.FC<{
  title: string;
  count?: number;
}> = ({ title, count }) => (
  <div
    style={{
      padding: '15px 20px',
      borderBottom: '1px solid var(--border-default)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
    }}
  >
    <h3
      className="truncate-1"
      style={{
        fontFamily: 'var(--font-sans)',
        fontWeight: 700,
        fontSize: '15.5px',
        color: 'var(--text-primary)',
      }}
    >
      {title}
    </h3>
    {count !== undefined && (
      <span
        className="tabular-nums"
        style={{
          fontSize: '12.5px',
          fontWeight: 700,
          color: 'var(--text-secondary)',
          flexShrink: 0,
        }}
      >
        {count}
      </span>
    )}
  </div>
);

const StatCell: React.FC<{
  label: string;
  value: React.ReactNode;
}> = ({ label, value }) => (
  <Card padding="sm">
    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
      {label}
    </div>
    <div
      className="wrap-anywhere"
      style={{
        fontSize: '14.5px',
        fontWeight: 700,
        color: 'var(--text-primary)',
        lineHeight: 1.35,
      }}
    >
      {value}
    </div>
  </Card>
);

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  results,
  translatedContent,
  searchQuery = '',
}) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'details' | 'risks' | 'actions'>('summary');

  const analysis = results.analysis;
  if (!analysis) return null;

  const q = searchQuery.trim().toLowerCase();
  const summary = translatedContent?.plain_language_summary || analysis.plain_language_summary;
  const keyPoints = translatedContent?.key_points_translated?.length
    ? translatedContent.key_points_translated
    : analysis.key_points;
  const obligations = translatedContent?.obligations_translated?.length
    ? translatedContent.obligations_translated
    : analysis.obligations;
  const deadlines = translatedContent?.deadlines_translated?.length
    ? translatedContent.deadlines_translated
    : analysis.deadlines;
  const actions = translatedContent?.actions_to_take_translated?.length
    ? translatedContent.actions_to_take_translated
    : analysis.actions_to_take;

  const riskCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    analysis.risks.forEach((r) => {
      if (r.risk_level in counts) counts[r.risk_level] += 1;
    });
    return counts;
  }, [analysis.risks]);

  const totalRisks = analysis.risks.length;

  const filteredKeyPoints = useMemo(() => {
    if (!q) return keyPoints;
    return keyPoints.filter(
      (kp: any) =>
        kp.heading?.toLowerCase().includes(q) || kp.detail?.toLowerCase().includes(q)
    );
  }, [keyPoints, q]);

  const filteredObligations = useMemo(() => {
    if (!q) return obligations;
    return obligations.filter(
      (ob: any) =>
        ob.party?.toLowerCase().includes(q) || ob.obligation?.toLowerCase().includes(q)
    );
  }, [obligations, q]);

  const filteredDeadlines = useMemo(() => {
    if (!q) return deadlines;
    return deadlines.filter(
      (dl: any) =>
        dl.description?.toLowerCase().includes(q) ||
        dl.date_or_period?.toLowerCase().includes(q)
    );
  }, [deadlines, q]);

  const filteredPenalties = useMemo(() => {
    if (!q) return analysis.penalties;
    return analysis.penalties.filter(
      (p) =>
        p.trigger.toLowerCase().includes(q) ||
        p.penalty_description.toLowerCase().includes(q)
    );
  }, [analysis.penalties, q]);

  const filteredRisks = useMemo(() => {
    const sorted = [...analysis.risks].sort((a, b) => {
      const o = { critical: 0, high: 1, medium: 2, low: 3 };
      return o[a.risk_level] - o[b.risk_level];
    });
    if (!q) return sorted;
    return sorted.filter(
      (r) =>
        r.clause_text.toLowerCase().includes(q) ||
        r.plain_language_explanation.toLowerCase().includes(q) ||
        r.recommendation.toLowerCase().includes(q)
    );
  }, [analysis.risks, q]);

  const filteredActions = useMemo(() => {
    const sorted = [...(actions as any[])].sort((a, b) => {
      const o = { critical: 0, high: 1, medium: 2, low: 3 };
      return o[a.priority as RiskLevel] - o[b.priority as RiskLevel];
    });
    if (!q) return sorted;
    return sorted.filter(
      (a) =>
        a.action?.toLowerCase().includes(q) ||
        a.note?.toLowerCase().includes(q) ||
        a.deadline?.toLowerCase().includes(q)
    );
  }, [actions, q]);

  const riskCfg = getRiskConfig(analysis.overall_risk_level);

  const tabs = [
    { id: 'summary', label: 'Summary', count: filteredKeyPoints.length },
    {
      id: 'details',
      label: 'Obligations & Dates',
      count: filteredObligations.length + filteredDeadlines.length + filteredPenalties.length,
    },
    { id: 'risks', label: 'Risks', count: filteredRisks.length },
    { id: 'actions', label: 'Actions', count: filteredActions.length },
  ] as const;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Overview stats */}
      <div className="grid-stats-4">
        <StatCell label="Document Type" value={analysis.document_type_detected} />
        <StatCell label="Overall Risk" value={<RiskBadge level={analysis.overall_risk_level} size="sm" />} />
        <StatCell label="Key Points" value={`${analysis.key_points.length} found`} />
        <StatCell label="Analyzed" value={formatDate(analysis.analyzed_at)} />
      </div>

      {/* Risk summary & visual severity distribution */}
      {(analysis.risk_summary || totalRisks > 0) && (
        <Card
          padding="md"
          style={{
            backgroundColor: riskCfg.bg,
            borderColor: riskCfg.border,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
              marginBottom: '6px',
            }}
          >
            <span style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>
              Risk Assessment
            </span>
            <RiskBadge level={analysis.overall_risk_level} size="sm" />
          </div>

          {analysis.risk_summary && (
            <p
              className="wrap-anywhere"
              style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.6 }}
            >
              {analysis.risk_summary}
            </p>
          )}

          {totalRisks > 0 && (
            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: `1px solid ${riskCfg.border}` }}>
              <div
                style={{
                  display: 'flex',
                  height: '7px',
                  borderRadius: 'var(--radius-pill)',
                  overflow: 'hidden',
                  backgroundColor: 'rgba(255,255,255,0.65)',
                  gap: '2px',
                  marginBottom: '8px',
                }}
                aria-label="Risk severity distribution"
              >
                {riskCounts.critical > 0 && (
                  <div style={{ width: `${(riskCounts.critical / totalRisks) * 100}%`, backgroundColor: '#C84B31' }} />
                )}
                {riskCounts.high > 0 && (
                  <div style={{ width: `${(riskCounts.high / totalRisks) * 100}%`, backgroundColor: '#D97736' }} />
                )}
                {riskCounts.medium > 0 && (
                  <div style={{ width: `${(riskCounts.medium / totalRisks) * 100}%`, backgroundColor: '#E9A23B' }} />
                )}
                {riskCounts.low > 0 && (
                  <div style={{ width: `${(riskCounts.low / totalRisks) * 100}%`, backgroundColor: '#4C7A5A' }} />
                )}
              </div>
              <div
                className="tabular-nums"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                {riskCounts.critical > 0 && <span>Critical: {riskCounts.critical}</span>}
                {riskCounts.high > 0 && <span>High: {riskCounts.high}</span>}
                {riskCounts.medium > 0 && <span>Medium: {riskCounts.medium}</span>}
                {riskCounts.low > 0 && <span>Low: {riskCounts.low}</span>}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Horizontal pill tab filter row */}
      <div className="chip-scroll-row" role="tablist" aria-label="Analysis sections">
        {tabs.map((tab) => (
          <FilterChip
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            active={activeTab === tab.id}
            count={tab.count}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </FilterChip>
        ))}
      </div>

      {/* Tab: Summary */}
      {activeTab === 'summary' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Card padding="none" style={{ overflow: 'hidden' }}>
            <SectionHeader title="Plain Language Summary" />
            <div
              className="wrap-anywhere"
              style={{
                padding: '18px 20px',
                fontSize: '15px',
                lineHeight: 1.75,
                color: 'var(--text-primary)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {summary}
            </div>
          </Card>

          {filteredKeyPoints.length > 0 && (
            <Card padding="none" style={{ overflow: 'hidden' }}>
              <SectionHeader title="Key Points" count={filteredKeyPoints.length} />
              <div>
                {filteredKeyPoints.map((kp: any, i: number) => (
                  <div
                    key={i}
                    style={{
                      padding: '14px 20px',
                      borderBottom:
                        i < filteredKeyPoints.length - 1 ? '1px solid var(--border-default)' : 'none',
                      backgroundColor: kp.important ? 'var(--bg-surface-warm)' : 'var(--bg-surface)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        flexWrap: 'wrap',
                        marginBottom: '4px',
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                        {kp.heading}
                      </span>
                      {kp.important && <StatusChip tone="pending" label="Key Clause" size="sm" />}
                    </div>
                    <p
                      className="wrap-anywhere"
                      style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}
                    >
                      {kp.detail}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Tab: Details (Obligations, Deadlines, Penalties) */}
      {activeTab === 'details' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {filteredObligations.length > 0 && (
            <Card padding="none" style={{ overflow: 'hidden' }}>
              <SectionHeader title="Obligations" count={filteredObligations.length} />
              <div>
                {filteredObligations.map((ob: any, i: number) => (
                  <div
                    key={i}
                    style={{
                      padding: '14px 20px',
                      borderBottom:
                        i < filteredObligations.length - 1 ? '1px solid var(--border-default)' : 'none',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '6px',
                      }}
                    >
                      <StatusChip tone="active" label={ob.party} size="sm" />
                      {(ob.frequency || ob.amount) && (
                        <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                          {[ob.frequency, ob.amount].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </div>
                    <p className="wrap-anywhere" style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.6 }}>
                      {ob.obligation}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {filteredDeadlines.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Important Deadlines ({filteredDeadlines.length})
              </div>
              {filteredDeadlines.map((dl: any, i: number) => {
                const cfg = getRiskConfig(dl.priority);
                return (
                  <CaseCard
                    key={i}
                    title={dl.description}
                    subtitle={dl.consequence ? `If missed: ${dl.consequence}` : undefined}
                    statusTone={cfg.tone}
                    statusLabel={dl.date_or_period}
                  />
                );
              })}
            </div>
          )}

          {filteredPenalties.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Penalties ({filteredPenalties.length})
              </div>
              {filteredPenalties.map((pen, i) => {
                const cfg = getRiskConfig(pen.risk_level);
                return (
                  <CaseCard
                    key={i}
                    title={`Trigger: ${pen.trigger}`}
                    subtitle={pen.penalty_description}
                    meta={
                      pen.amount_or_severity
                        ? `Amount / Severity: ${pen.amount_or_severity}`
                        : undefined
                    }
                    statusTone={cfg.tone}
                    statusLabel={cfg.label}
                  />
                );
              })}
            </div>
          )}

          {filteredObligations.length === 0 &&
            filteredDeadlines.length === 0 &&
            filteredPenalties.length === 0 && (
              <StateView
                variant="empty"
                title="No matching details"
                description={
                  q
                    ? `No obligations, deadlines, or penalties matched "${searchQuery}".`
                    : 'No specific obligations, deadlines, or penalties were detected.'
                }
              />
            )}
        </div>
      )}

      {/* Tab: Risks */}
      {activeTab === 'risks' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredRisks.length === 0 ? (
            <StateView
              variant="empty"
              icon={<CheckCircleIcon size={22} />}
              title={q ? 'No matching risk clauses' : 'No high-risk clauses found'}
              description={
                q
                  ? `Nothing matched "${searchQuery}".`
                  : 'The analysis did not detect significantly risky clauses.'
              }
            />
          ) : (
            filteredRisks.map((risk, i) => {
              const cfg = getRiskConfig(risk.risk_level);
              return (
                <CaseCard
                  key={i}
                  title={risk.plain_language_explanation}
                  statusTone={cfg.tone}
                  statusLabel={cfg.label}
                  footer={
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div
                        className="wrap-anywhere"
                        style={{
                          fontSize: '13px',
                          color: 'var(--text-secondary)',
                          fontStyle: 'italic',
                          padding: '10px 12px',
                          backgroundColor: 'var(--bg-canvas)',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-default)',
                          lineHeight: 1.55,
                        }}
                      >
                        “{risk.clause_text}”
                      </div>
                      <div
                        className="wrap-anywhere"
                        style={{
                          padding: '10px 12px',
                          backgroundColor: cfg.bg,
                          border: `1px solid ${cfg.border}`,
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                          lineHeight: 1.55,
                        }}
                      >
                        <strong>Recommendation:</strong> {risk.recommendation}
                      </div>
                    </div>
                  }
                />
              );
            })
          )}
        </div>
      )}

      {/* Tab: Actions */}
      {activeTab === 'actions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredActions.length === 0 ? (
            <StateView
              variant="empty"
              title="No matching action items"
              description={
                q ? `No actions matched "${searchQuery}".` : 'No specific action items identified.'
              }
            />
          ) : (
            <Card padding="none" style={{ overflow: 'hidden' }}>
              {filteredActions.map((action: any, i: number) => {
                const cfg = getRiskConfig(action.priority);
                return (
                  <div
                    key={i}
                    style={{
                      padding: '14px 20px',
                      borderBottom:
                        i < filteredActions.length - 1 ? '1px solid var(--border-default)' : 'none',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                        {i + 1}. {action.action}
                      </div>
                      {action.note && (
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          {action.note}
                        </div>
                      )}
                      {action.deadline && (
                        <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 600 }}>
                          By: {action.deadline}
                        </div>
                      )}
                    </div>
                    <StatusChip tone={cfg.tone} label={cfg.label} size="sm" />
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      )}

      {/* Disclaimer */}
      <div
        style={{
          padding: '12px 16px',
          backgroundColor: 'var(--bg-subtle)',
          border: '1px solid var(--border-default)',
          borderRadius: '14px',
          fontSize: '12.5px',
          color: 'var(--text-secondary)',
          lineHeight: 1.55,
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
        }}
      >
        <span style={{ color: 'var(--text-primary)', display: 'inline-flex', marginTop: '2px', flexShrink: 0 }}>
          <ScaleIcon size={15} />
        </span>
        <span className="wrap-anywhere">{analysis.disclaimer}</span>
      </div>
    </div>
  );
};

export default AnalysisDashboard;
