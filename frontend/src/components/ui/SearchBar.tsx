/**
 * Samvid AI — Full-Pill Search Bar (Reference 1 style + keyboard shortcut)
 */
import React, { useRef, useEffect } from 'react';
import { SearchIcon, SparklesIcon, SlidersIcon, XIcon } from './Icons';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onAiAction?: () => void;
  aiLabel?: string;
  onFilterClick?: () => void;
  filterActive?: boolean;
  ariaLabel?: string;
  enableShortcut?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search clauses, terms, or tools…',
  onSubmit,
  onAiAction,
  aiLabel = 'AI Mode',
  onFilterClick,
  filterActive = false,
  ariaLabel = 'Search',
  enableShortcut = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!enableShortcut) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (!isTyping && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [enableShortcut]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSubmit) {
      e.preventDefault();
      onSubmit();
    } else if (e.key === 'Escape' && value) {
      onChange('');
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-pill)',
        padding: '4px 6px 4px 16px',
        boxShadow: 'var(--shadow-xs)',
        minHeight: '46px',
        width: '100%',
      }}
    >
      <span
        style={{
          color: 'var(--text-primary)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <SearchIcon size={17} />
      </span>

      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        style={{
          flex: 1,
          minWidth: 0,
          border: 'none',
          outline: 'none',
          background: 'transparent',
          color: 'var(--text-primary)',
          fontSize: '14px',
          fontWeight: 500,
          padding: '6px 0',
        }}
      />

      {enableShortcut && !value && (
        <span className="samvid-kbd hide-kbd-sm" aria-hidden="true">
          /
        </span>
      )}

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          style={{
            width: '30px',
            height: '30px',
            borderRadius: 'var(--radius-pill)',
            border: 'none',
            background: 'var(--bg-subtle)',
            color: 'var(--text-secondary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <XIcon size={14} />
        </button>
      )}

      {onFilterClick && (
        <button
          type="button"
          onClick={onFilterClick}
          aria-label="Filter options"
          aria-pressed={filterActive}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-pill)',
            border: `1px solid ${filterActive ? 'var(--text-primary)' : 'transparent'}`,
            background: filterActive ? 'var(--bg-subtle)' : 'transparent',
            color: 'var(--text-primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <SlidersIcon size={16} />
        </button>
      )}

      {onAiAction && (
        <button
          type="button"
          onClick={onAiAction}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            minHeight: '36px',
            padding: '0 13px 0 6px',
            borderRadius: 'var(--radius-pill)',
            border: 'none',
            backgroundColor: '#EFC378',
            color: 'var(--text-primary)',
            fontSize: '12.5px',
            fontWeight: 700,
            cursor: 'pointer',
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: 'var(--text-primary)',
              color: 'var(--text-on-dark)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SparklesIcon size={13} />
          </span>
          <span>{aiLabel}</span>
        </button>
      )}
    </div>
  );
};
