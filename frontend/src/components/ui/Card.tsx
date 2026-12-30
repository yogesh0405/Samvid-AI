/**
 * Samvid AI — Card & CaseCard Components (20px radius, Reference 1 aesthetic)
 */
import React from 'react';
import { StatusChip, StatusTone } from './Chip';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PAD_MAP = {
  none: '0',
  sm: '14px',
  md: '20px',
  lg: '24px',
};

export const Card: React.FC<CardProps> = ({
  interactive = false,
  padding = 'md',
  className = '',
  style,
  children,
  ...props
}) => (
  <div
    className={`samvid-card ${interactive ? 'samvid-card--interactive' : ''} ${className}`}
    style={{
      padding: PAD_MAP[padding],
      ...style,
    }}
    {...props}
  >
    {children}
  </div>
);

const BAR_COLORS: Record<StatusTone, string> = {
  active: '#4FBDE0',
  pending: '#E9A23B',
  onHold: '#9A958A',
  closed: '#4C7A5A',
  critical: '#C84B31',
};

export interface CaseCardProps {
  title: string;
  subtitle?: string;
  meta?: string;
  categoryIcon?: React.ReactNode;
  categoryLabel?: string;
  statusTone?: StatusTone;
  statusLabel?: string;
  highlighted?: boolean;
  footer?: React.ReactNode;
  onClick?: () => void;
}

export const CaseCard: React.FC<CaseCardProps> = ({
  title,
  subtitle,
  meta,
  categoryIcon,
  categoryLabel,
  statusTone = 'active',
  statusLabel,
  highlighted = false,
  footer,
  onClick,
}) => {
  const barColor = BAR_COLORS[statusTone];
  const interactive = Boolean(onClick);

  return (
    <Card
      interactive={interactive}
      padding="md"
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      style={{
        cursor: interactive ? 'pointer' : undefined,
        backgroundColor: highlighted ? '#FFFEFA' : 'var(--bg-surface)',
        borderColor: highlighted ? 'var(--accent-amber-border)' : 'var(--border-default)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
        {/* Left vertical status accent bar (Reference 1 motif) */}
        <div
          aria-hidden="true"
          style={{
            width: '4px',
            alignSelf: 'stretch',
            minHeight: '38px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: barColor,
            flexShrink: 0,
          }}
        />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div
                className="clamp-2 wrap-anywhere"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 700,
                  fontSize: '15px',
                  lineHeight: 1.4,
                  color: 'var(--text-primary)',
                }}
              >
                {title}
              </div>
              {subtitle && (
                <div
                  className="wrap-anywhere"
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    marginTop: '4px',
                    lineHeight: 1.5,
                  }}
                >
                  {subtitle}
                </div>
              )}
            </div>

            {statusLabel && <StatusChip tone={statusTone} label={statusLabel} size="sm" />}
          </div>

          {(meta || categoryLabel) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginTop: '10px',
                fontSize: '12.5px',
                color: 'var(--text-secondary)',
              }}
            >
              {meta && <span className="truncate-1">{meta}</span>}
              {categoryLabel && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                  {categoryIcon}
                  <span>{categoryLabel}</span>
                </span>
              )}
            </div>
          )}

          {footer && <div style={{ marginTop: '12px' }}>{footer}</div>}
        </div>
      </div>
    </Card>
  );
};
