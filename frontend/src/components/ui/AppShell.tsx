/**
 * Samvid AI — Responsive Navigation Shell
 * - Mobile (360–767px): Compact top header + floating pill bottom navigation
 * - Tablet (768–1023px): Compact left icon rail + top bar
 * - Desktop (1024px+): Left sidebar + top bar with search & actions (max 1280px content)
 */
import React from 'react';
import { SearchBar } from './SearchBar';
import { StatusChip, StatusTone } from './Chip';
import { Button } from './Button';
import {
  AiChatSparkIcon,
  CalendarIcon,
  CompareIcon,
  FileTextIcon,
  HomeIcon,
  RotateCcwIcon,
  SamvidLogoIcon,
  ScaleIcon,
  ToolIcon,
  TrashIcon,
  UsersIcon,
} from './Icons';

export type NavKey =
  | 'home'
  | 'tools'
  | 'court'
  | 'ipc'
  | 'docgen'
  | 'lawyer'
  | 'compare';

export interface AppShellProps {
  activeNav: NavKey;
  onNavigate: (key: NavKey) => void;
  hasDocument: boolean;
  documentName?: string;
  documentStatus?: { tone: StatusTone; label: string };
  searchValue: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit?: () => void;
  onAiAction?: () => void;
  onNewDocument?: () => void;
  onDeleteDocument?: () => void;
  children: React.ReactNode;
}

interface NavItemConfig {
  key: NavKey;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  requiresDocument?: boolean;
}

const NAV_ITEMS: NavItemConfig[] = [
  { key: 'home', label: 'Home', shortLabel: 'Home', icon: <HomeIcon size={18} /> },
  {
    key: 'tools',
    label: 'Tools & Report',
    shortLabel: 'Tools',
    icon: <ToolIcon size={18} />,
    requiresDocument: true,
  },
  {
    key: 'court',
    label: 'Court Dates',
    shortLabel: 'Dates',
    icon: <CalendarIcon size={18} />,
    requiresDocument: true,
  },
  {
    key: 'ipc',
    label: 'IPC / CrPC',
    shortLabel: 'IPC',
    icon: <ScaleIcon size={18} />,
    requiresDocument: true,
  },
  {
    key: 'docgen',
    label: 'Draft Letters',
    shortLabel: 'Drafts',
    icon: <FileTextIcon size={18} />,
    requiresDocument: true,
  },
  {
    key: 'compare',
    label: 'Compare Versions',
    shortLabel: 'Compare',
    icon: <CompareIcon size={18} />,
    requiresDocument: true,
  },
  {
    key: 'lawyer',
    label: 'Find a Lawyer',
    shortLabel: 'Lawyers',
    icon: <UsersIcon size={18} />,
    requiresDocument: true,
  },
];

const NAV_LABELS: Record<NavKey, string> = {
  home: 'Overview',
  tools: 'Tools & Report',
  court: 'Court Dates',
  ipc: 'IPC / CrPC',
  docgen: 'Draft Letters',
  compare: 'Compare Versions',
  lawyer: 'Find a Lawyer',
};

const MOBILE_NAV_KEYS: NavKey[] = ['home', 'tools', 'court', 'lawyer'];

export const AppShell: React.FC<AppShellProps> = ({
  activeNav,
  onNavigate,
  hasDocument,
  documentName,
  documentStatus,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  onAiAction,
  onNewDocument,
  onDeleteDocument,
  children,
}) => {
  const mobileItems = NAV_ITEMS.filter((item) => MOBILE_NAV_KEYS.includes(item.key));

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* ── Desktop Sidebar / Tablet Compact Rail ── */}
      <aside className="app-sidebar" aria-label="Primary navigation">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '11px',
            padding: '4px 8px 20px',
            marginBottom: '8px',
          }}
        >
          <SamvidLogoIcon
            size={36}
            style={{ flexShrink: 0, display: 'block' }}
          />
          <div className="app-sidebar-brand-text" style={{ minWidth: 0 }}>
            <div className="font-display" style={{ fontSize: '21px', lineHeight: 1.05 }}>
              Samvid AI
            </div>
            <div
              style={{
                fontSize: '11.5px',
                color: 'var(--text-secondary)',
                marginTop: '2px',
              }}
            >
              Legal Assistant
            </div>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const disabled = false;
            const active = activeNav === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => !disabled && onNavigate(item.key)}
                disabled={disabled}
                title={disabled ? 'Upload and analyze a document first' : item.label}
                aria-current={active ? 'page' : undefined}
                className="app-sidebar-nav-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '11px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  backgroundColor: active ? 'var(--text-primary)' : 'transparent',
                  color: active
                    ? 'var(--text-on-dark)'
                    : disabled
                    ? 'var(--text-muted)'
                    : 'var(--text-secondary)',
                  fontSize: '13.5px',
                  fontWeight: active ? 600 : 500,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  opacity: disabled ? 0.5 : 1,
                  transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                }}
              >
                <span style={{ display: 'inline-flex', flexShrink: 0 }}>{item.icon}</span>
                <span className="app-sidebar-label truncate-1">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div
          className="app-sidebar-footer-card"
          style={{
            padding: '12px 10px 4px',
            borderTop: '1px solid var(--border-default)',
            fontSize: '11.5px',
            color: 'var(--text-muted)',
            lineHeight: 1.55,
          }}
        >
          Files are encrypted in transit and deleted automatically after 24 hours.
        </div>
      </aside>

      {/* ── Main Column (Topbar + Content) ── */}
      <div className="app-main-wrap">
        <header className="app-topbar">
          <div className="app-topbar-inner">
            {/* Mobile Brand Mark */}
            <div
              className="mobile-only-brand"
              style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}
            >
              <SamvidLogoIcon
                size={32}
                style={{ flexShrink: 0, display: 'block' }}
              />
              <div style={{ minWidth: 0 }}>
                <div className="font-display truncate-1" style={{ fontSize: '19px', lineHeight: 1.05 }}>
                  Samvid AI
                </div>
                {documentName && (
                  <div
                    className="truncate-1"
                    style={{ fontSize: '11.5px', color: 'var(--text-secondary)', maxWidth: '150px' }}
                  >
                    {documentName}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop/Tablet Breadcrumb + Search Bar */}
            <div
              className="desktop-topbar-search"
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                minWidth: 0,
              }}
            >
              <div
                className="desktop-breadcrumb"
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <span>Samvid AI</span>
                <span style={{ margin: '0 6px', opacity: 0.5 }}>/</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                  {NAV_LABELS[activeNav]}
                </span>
              </div>

              <div style={{ flex: 1, maxWidth: '420px', minWidth: 0 }}>
                <SearchBar
                  value={searchValue}
                  onChange={onSearchChange}
                  onSubmit={onSearchSubmit}
                  onAiAction={onAiAction}
                  aiLabel="AI Mode"
                  enableShortcut
                  placeholder={
                    hasDocument
                      ? 'Search clauses, risks, or dates…'
                      : 'Search document types…'
                  }
                />
              </div>
            </div>

            {/* Right Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              {documentStatus && (
                <div className="hide-on-xs">
                  <StatusChip tone={documentStatus.tone} label={documentStatus.label} size="sm" />
                </div>
              )}

              {onNewDocument && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onNewDocument}
                  leftIcon={<RotateCcwIcon size={15} />}
                >
                  <span className="hide-on-xs">New Doc</span>
                </Button>
              )}

              {onDeleteDocument && (
                <Button
                  variant="danger-outline"
                  size="sm"
                  onClick={onDeleteDocument}
                  aria-label="Delete document"
                  leftIcon={<TrashIcon size={15} />}
                >
                  <span className="hide-on-xs">Delete</span>
                </Button>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="app-content">{children}</main>
      </div>

      {/* ── Desktop & Tablet Bottom-Right AI Chat Icon Button ── */}
      <button
        type="button"
        onClick={onAiAction}
        aria-label="AI Legal Chat"
        title="AI Legal Chat"
        className="desktop-ai-fab"
      >
        <AiChatSparkIcon size={23} />
      </button>

      {/* ── Mobile Floating Bottom Navigation (360–767px) ── */}
      <div className="mobile-bottom-nav-wrap">
        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          {mobileItems.map((item) => {
            const disabled = false;
            const active = activeNav === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => !disabled && onNavigate(item.key)}
                disabled={disabled}
                aria-current={active ? 'page' : undefined}
                className={`mobile-nav-item ${active ? 'is-active' : ''}`}
              >
                {item.icon}
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onAiAction}
          aria-label="AI Legal Chat"
          title="AI Legal Chat"
          className="mobile-ai-fab"
        >
          <AiChatSparkIcon size={20} />
        </button>
      </div>

      <style>{`
        .desktop-topbar-search {
          display: none !important;
        }
        .desktop-breadcrumb {
          display: none;
        }
        .mobile-only-brand {
          display: flex;
        }
        .hide-on-xs {
          display: none;
        }
        .desktop-ai-fab {
          display: none;
        }
        .mobile-ai-fab {
          pointer-events: auto;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background-color: var(--text-primary);
          color: #F9F7F2;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-nav);
          cursor: pointer;
          flex-shrink: 0;
          transition: transform var(--transition-fast), background-color var(--transition-fast), box-shadow var(--transition-fast);
        }
        .mobile-ai-fab:hover {
          background-color: var(--accent-primary-hover);
          transform: translateY(-1px);
        }
        .mobile-ai-fab:active {
          transform: scale(0.97);
        }
        @media (min-width: 480px) {
          .hide-on-xs {
            display: inline-flex;
          }
        }
        @media (min-width: 768px) {
          .desktop-topbar-search {
            display: flex !important;
          }
          .mobile-only-brand {
            display: none !important;
          }
          .desktop-ai-fab {
            position: fixed;
            right: 28px;
            bottom: 28px;
            z-index: 60;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            border: 1px solid rgba(255, 255, 255, 0.12);
            background-color: var(--text-primary);
            color: #FFFFFF;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            box-shadow: var(--shadow-nav);
            cursor: pointer;
            transition: transform var(--transition-fast), background-color var(--transition-fast), box-shadow var(--transition-fast);
          }
          .desktop-ai-fab:hover {
            background-color: var(--accent-primary-hover);
            transform: translateY(-2px);
            box-shadow: 0 14px 36px rgba(33, 29, 16, 0.18), 0 4px 10px rgba(33, 29, 16, 0.08);
          }
          .desktop-ai-fab:active {
            transform: scale(0.97);
          }
        }
        @media (min-width: 1024px) {
          .desktop-breadcrumb {
            display: block;
          }
        }
      `}</style>
    </div>
  );
};
