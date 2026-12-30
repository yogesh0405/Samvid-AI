/**
 * Samvid AI — Filter Chips & Semantic Status Chips
 * Always displays text labels alongside color indicators, using dark text on light chips.
 */
import React from 'react';

export type StatusTone = 'active' | 'pending' | 'onHold' | 'closed' | 'critical';

const STATUS_STYLES: Record<
  StatusTone,
  { dot: string; bg: string; border: string; defaultLabel: string }
> = {
  active: {
    dot: '#4FBDE0',
    bg: '#E3F5FB',
    border: '#9EDDF0',
    defaultLabel: 'Active',
  },
  pending: {
    dot: '#E9A23B',
    bg: '#FBF1DE',
    border: '#F0CA8B',
    defaultLabel: 'Pending',
  },
  onHold: {
    dot: '#9A958A',
    bg: '#EFECE6',
    border: '#D2CDC1',
    defaultLabel: 'On Hold',
  },
  closed: {
    dot: '#4C7A5A',
    bg: '#E7F0EA',
    border: '#A9C7B3',
    defaultLabel: 'Closed',
  },
  critical: {
    dot: '#C84B31',
    bg: '#FBEBE7',
    border: '#EBB8AE',
    defaultLabel: 'Critical',
  },
};

export interface StatusChipProps {
  tone: StatusTone;
  label?: string;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
}

export const StatusChip: React.FC<StatusChipProps> = ({
  tone,
  label,
  size = 'md',
  icon,
}) => {
  const cfg = STATUS_STYLES[tone] || STATUS_STYLES.pending;
  const text = label || cfg.defaultLabel;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: size === 'sm' ? '3px 10px' : '5px 12px',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.border}`,
        color: 'var(--text-primary)',
        fontSize: size === 'sm' ? '11.5px' : '12.5px',
        fontWeight: 700,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      {icon ? (
        <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--text-primary)' }}>
          {icon}
        </span>
      ) : (
        <span
          aria-hidden="true"
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: cfg.dot,
            flexShrink: 0,
          }}
        />
      )}
      <span>{text}</span>
    </span>
  );
};

export interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: React.ReactNode;
  count?: number;
}

export const FilterChip: React.FC<FilterChipProps> = ({
  active = false,
  icon,
  count,
  children,
  style,
  ...props
}) => (
  <button
    type="button"
    aria-pressed={active}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      minHeight: '38px',
      padding: '0 14px',
      borderRadius: 'var(--radius-pill)',
      border: `1px solid ${active ? 'var(--text-primary)' : 'var(--border-default)'}`,
      backgroundColor: active ? 'var(--text-primary)' : 'var(--bg-surface)',
      color: active ? 'var(--text-on-dark)' : 'var(--text-secondary)',
      fontSize: '13px',
      fontWeight: 600,
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      flexShrink: 0,
      transition: 'all var(--transition-fast)',
      ...style,
    }}
    {...props}
  >
    {icon && <span style={{ display: 'inline-flex' }}>{icon}</span>}
    <span>{children}</span>
    {count !== undefined && (
      <span
        style={{
          fontSize: '11px',
          fontWeight: 700,
          padding: '1px 7px',
          borderRadius: 'var(--radius-pill)',
          backgroundColor: active ? 'rgba(249,247,242,0.18)' : 'var(--bg-subtle)',
          color: active ? 'var(--text-on-dark)' : 'var(--text-primary)',
        }}
      >
        {count}
      </span>
    )}
  </button>
);
