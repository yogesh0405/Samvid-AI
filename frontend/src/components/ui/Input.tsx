/**
 * Samvid AI — Reusable Input & Select Components
 */
import React from 'react';
import { ChevronDownIcon } from './Icons';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  leftIcon,
  id,
  style,
  ...props
}) => {
  const inputId = id || React.useId();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          {label}
          {hint && (
            <span style={{ fontWeight: 400, color: 'var(--text-secondary)', marginLeft: '6px' }}>
              {hint}
            </span>
          )}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {leftIcon && (
          <span
            style={{
              position: 'absolute',
              left: '14px',
              color: 'var(--text-secondary)',
              display: 'inline-flex',
              pointerEvents: 'none',
            }}
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          style={{
            width: '100%',
            minHeight: '44px',
            padding: leftIcon ? '10px 14px 10px 40px' : '10px 14px',
            borderRadius: 'var(--radius-md)',
            border: `1.5px solid ${error ? 'var(--status-danger)' : 'var(--border-default)'}`,
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            fontSize: '14px',
            transition: 'border-color var(--transition-fast)',
            ...style,
          }}
          {...props}
        />
      </div>
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--status-danger)', fontWeight: 500 }}>
          {error}
        </span>
      )}
    </div>
  );
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  hint,
  error,
  id,
  children,
  style,
  ...props
}) => {
  const selectId = id || React.useId();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label
          htmlFor={selectId}
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          {label}
          {hint && (
            <span style={{ fontWeight: 400, color: 'var(--text-secondary)', marginLeft: '6px' }}>
              {hint}
            </span>
          )}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <select
          id={selectId}
          style={{
            width: '100%',
            minHeight: '44px',
            padding: '10px 38px 10px 14px',
            borderRadius: 'var(--radius-md)',
            border: `1.5px solid ${error ? 'var(--status-danger)' : 'var(--border-default)'}`,
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            fontSize: '14px',
            appearance: 'none',
            cursor: 'pointer',
            ...style,
          }}
          {...props}
        >
          {children}
        </select>
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '12px',
            color: 'var(--text-secondary)',
            pointerEvents: 'none',
            display: 'inline-flex',
          }}
        >
          <ChevronDownIcon size={16} />
        </span>
      </div>
      {error && (
        <span style={{ fontSize: '12px', color: 'var(--status-danger)', fontWeight: 500 }}>
          {error}
        </span>
      )}
    </div>
  );
};
