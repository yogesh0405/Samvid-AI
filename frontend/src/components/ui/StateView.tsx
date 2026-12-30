/**
 * Samvid AI — Loading, Empty, and Error State Components
 */
import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { AlertTriangleIcon, FileTextIcon } from './Icons';

export interface StateViewProps {
  variant: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const StateView: React.FC<StateViewProps> = ({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => {
  const isError = variant === 'error';
  const isLoading = variant === 'loading';

  return (
    <Card
      padding="lg"
      style={{
        textAlign: 'center',
        borderColor: isError ? 'var(--status-danger-border)' : 'var(--border-default)',
        backgroundColor: isError ? 'var(--status-danger-bg)' : 'var(--bg-surface)',
      }}
    >
      <div
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '16px',
          margin: '0 auto 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isError ? '#FFFFFF' : 'var(--bg-subtle)',
          color: isError ? 'var(--status-danger)' : 'var(--text-primary)',
          border: `1px solid ${isError ? 'var(--status-danger-border)' : 'var(--border-default)'}`,
        }}
      >
        {isLoading ? (
          <span
            className="samvid-spin"
            aria-hidden="true"
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              border: '2.5px solid var(--border-default)',
              borderTopColor: 'var(--text-primary)',
              display: 'inline-block',
            }}
          />
        ) : icon ? (
          icon
        ) : isError ? (
          <AlertTriangleIcon size={22} />
        ) : (
          <FileTextIcon size={22} />
        )}
      </div>

      <h3 className="font-display" style={{ fontSize: '20px', marginBottom: '6px' }}>
        {title}
      </h3>

      {description && (
        <p
          style={{
            fontSize: '14px',
            color: isError ? 'var(--text-primary)' : 'var(--text-secondary)',
            maxWidth: '460px',
            margin: '0 auto',
            lineHeight: 1.6,
          }}
        >
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <div style={{ marginTop: '18px' }}>
          <Button variant={isError ? 'danger' : 'primary'} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </Card>
  );
};
