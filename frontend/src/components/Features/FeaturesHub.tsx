/**
 * Samvid AI — Features Hub
 * Hairline-divided tool list matching Reference 1's Profile/Firm rows.
 */
import React from 'react';
import {
  CalendarIcon,
  Card,
  ChevronRightIcon,
  CompareIcon,
  FileTextIcon,
  ScaleIcon,
  ToolIcon,
  UsersIcon,
} from '../ui';

interface FeaturesHubProps {
  documentId: string;
  documentType?: string;
  onOpenTools: () => void;
  onOpenCourtTracker: () => void;
  onOpenIPC: () => void;
  onOpenDocGen: () => void;
  onOpenLawyerFinder: () => void;
  onOpenComparison: () => void;
}

const FEATURES = [
  {
    id: 'tools',
    icon: <ToolIcon size={18} />,
    title: 'Document Tools',
    description: 'Action checklist, legal term dictionary, and downloadable report',
    action: 'onOpenTools',
  },
  {
    id: 'court',
    icon: <CalendarIcon size={18} />,
    title: 'Court Date Tracker',
    description: 'Review extracted deadlines and add them to Google Calendar',
    action: 'onOpenCourtTracker',
  },
  {
    id: 'ipc',
    icon: <ScaleIcon size={18} />,
    title: 'IPC / CrPC Explainer',
    description: 'Plain-language breakdown of legal sections cited in this document',
    action: 'onOpenIPC',
  },
  {
    id: 'docgen',
    icon: <FileTextIcon size={18} />,
    title: 'Legal Document Generator',
    description: 'Draft bail applications, reply notices, and objection letters',
    action: 'onOpenDocGen',
  },
  {
    id: 'lawyer',
    icon: <UsersIcon size={18} />,
    title: 'Lawyer Finder',
    description: 'Verified advocates by city and practice area, plus free legal aid',
    action: 'onOpenLawyerFinder',
  },
  {
    id: 'compare',
    icon: <CompareIcon size={18} />,
    title: 'Document Comparison',
    description: 'Compare two versions side by side to review added or removed clauses',
    action: 'onOpenComparison',
  },
] as const;

export default function FeaturesHub({
  onOpenTools,
  onOpenCourtTracker,
  onOpenIPC,
  onOpenDocGen,
  onOpenLawyerFinder,
  onOpenComparison,
}: FeaturesHubProps) {
  const handlers: Record<string, () => void> = {
    onOpenTools,
    onOpenCourtTracker,
    onOpenIPC,
    onOpenDocGen,
    onOpenLawyerFinder,
    onOpenComparison,
  };

  return (
    <section aria-labelledby="samvid-tools-heading" style={{ marginTop: '24px' }}>
      <h2
        id="samvid-tools-heading"
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: '15.5px',
          color: 'var(--text-primary)',
          marginBottom: '12px',
        }}
      >
        Tools for This Document
      </h2>

      <Card padding="none" style={{ overflow: 'hidden' }}>
        {FEATURES.map((feature, idx) => (
          <button
            key={feature.id}
            type="button"
            onClick={handlers[feature.action]}
            style={{
              width: '100%',
              textAlign: 'left',
              background: 'var(--bg-surface)',
              border: 'none',
              borderBottom:
                idx < FEATURES.length - 1 ? '1px solid var(--border-default)' : 'none',
              padding: '15px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              cursor: 'pointer',
              minHeight: '56px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
              <span style={{ color: 'var(--text-primary)', display: 'inline-flex', flexShrink: 0 }}>
                {feature.icon}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--text-primary)' }}>
                  {feature.title}
                </div>
                <div
                  className="wrap-anywhere"
                  style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}
                >
                  {feature.description}
                </div>
              </div>
            </div>

            <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', flexShrink: 0 }}>
              <ChevronRightIcon size={18} />
            </span>
          </button>
        ))}
      </Card>
    </section>
  );
}
