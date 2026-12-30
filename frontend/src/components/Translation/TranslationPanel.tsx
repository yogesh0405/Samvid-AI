/**
 * Samvid AI — Translation Panel
 * Language selector UI and translated content display.
 */
import React from 'react';
import { SUPPORTED_LANGUAGES, LanguageCode, TranslatedContent } from '../../types';
import { Card, StateView, StatusChip } from '../ui';

interface TranslationPanelProps {
  documentId: string | null;
  activeLanguage: LanguageCode;
  translatedContent: TranslatedContent | null;
  isLoading: boolean;
  error: string | null;
  onLanguageSelect: (code: LanguageCode) => void;
}

const TranslationPanel: React.FC<TranslationPanelProps> = ({
  documentId,
  activeLanguage,
  translatedContent,
  isLoading,
  error,
  onLanguageSelect,
}) => {
  if (!documentId) return null;

  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === activeLanguage);

  return (
    <Card padding="none" style={{ overflow: 'hidden' }}>
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h3
            style={{
              fontFamily: 'var(--font-sans)',
              fontWeight: 700,
              fontSize: '15.5px',
              color: 'var(--text-primary)',
            }}
          >
            Translate Summary
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            11 supported Indian languages
          </p>
        </div>

        {activeLangMeta && (
          <StatusChip tone="active" label={activeLangMeta.name} size="sm" />
        )}
      </div>

      <div style={{ padding: '16px 20px' }}>
        <div className="grid-languages" style={{ marginBottom: '16px' }}>
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isActive = activeLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onLanguageSelect(lang.code)}
                disabled={isLoading}
                aria-pressed={isActive}
                style={{
                  minHeight: '50px',
                  padding: '8px 10px',
                  borderRadius: '12px',
                  border: `1px solid ${isActive ? 'var(--text-primary)' : 'var(--border-default)'}`,
                  backgroundColor: isActive ? 'var(--text-primary)' : 'var(--bg-surface)',
                  color: isActive ? 'var(--text-on-dark)' : 'var(--text-primary)',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  textAlign: 'center',
                  transition: 'all var(--transition-fast)',
                  opacity: isLoading && !isActive ? 0.55 : 1,
                }}
              >
                <div style={{ fontSize: '13.5px', fontWeight: 700, lineHeight: 1.2 }}>
                  {lang.nativeName}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: isActive ? 'rgba(249, 247, 242, 0.78)' : 'var(--text-secondary)',
                    marginTop: '2px',
                  }}
                >
                  {lang.name}
                </div>
              </button>
            );
          })}
        </div>

        {isLoading && (
          <StateView
            variant="loading"
            title="Translating document…"
            description="Preparing your plain-language summary and action items."
          />
        )}

        {error && !isLoading && (
          <StateView variant="error" title="Translation unavailable" description={error} />
        )}

        {translatedContent && !isLoading && activeLanguage !== 'en' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                padding: '14px 16px',
                backgroundColor: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
              }}
            >
              <div
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                {activeLangMeta?.name} Summary
              </div>
              <div
                className="wrap-anywhere"
                style={{
                  fontSize: '14px',
                  lineHeight: 1.7,
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {translatedContent.plain_language_summary}
              </div>
            </div>

            {translatedContent.actions_to_take_translated?.length > 0 && (
              <div>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    marginBottom: '8px',
                  }}
                >
                  Actions to Take
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {translatedContent.actions_to_take_translated.map((action, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '10px 12px',
                        backgroundColor: 'var(--bg-canvas)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-default)',
                        fontSize: '13.5px',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <span
                        className="tabular-nums"
                        style={{
                          fontWeight: 700,
                          color: 'var(--text-secondary)',
                          flexShrink: 0,
                        }}
                      >
                        {i + 1}.
                      </span>
                      <span className="wrap-anywhere">{action.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default TranslationPanel;
