/**
 * Samvid AI — Floating Chat Widget
 * Document-grounded Q&A assistant.
 */
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import {
  ArrowRightIcon,
  MessageSquareIcon,
  ScaleIcon,
  SparklesIcon,
  StatusChip,
  XIcon,
} from '../ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface FloatingChatProps {
  documentId: string;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

const SUGGESTED = [
  'What is the notice period?',
  'Are there any penalties?',
  'What are my obligations?',
  'Is anything risky here?',
];

const FloatingChat: React.FC<FloatingChatProps> = ({
  documentId,
  externalOpen,
  onExternalOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const val = typeof next === 'function' ? next(open) : next;
    setInternalOpen(val);
    onExternalOpenChange?.(val);
  };

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [suggested, setSuggested] = useState(SUGGESTED);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const send = async (question: string) => {
    if (!question.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setInput('');
    setLoading(true);
    setSuggested([]);
    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const res = await axios.post(`${BASE_URL}/documents/${documentId}/chat`, {
        question,
        sessionId,
        history,
      });
      const data = res.data.data;
      setSessionId(data.sessionId);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.answer,
          confidence: data.confidence,
          sources: data.sources,
        },
      ]);
      if (data.suggestedQuestions?.length) {
        setSuggested(data.suggestedQuestions.slice(0, 3));
      }
      if (!open) setUnread((prev) => prev + 1);
    } catch (err: any) {
      const serverError =
        err?.response?.data?.error ||
        err?.error ||
        'Sorry, could not process your question. Please try again.';
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: serverError,
          confidence: 'high',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Ask Samvid AI about your document"
          className="samvid-chat-drawer"
          style={{
            position: 'fixed',
            bottom: '92px',
            right: '20px',
            width: 'min(390px, calc(100vw - 32px))',
            height: 'min(520px, calc(100vh - 140px))',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-nav)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '14px 18px',
              backgroundColor: 'var(--text-primary)',
              color: 'var(--text-on-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(227, 162, 58, 0.2)',
                  color: 'var(--accent-amber)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ScaleIcon size={18} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '14.5px' }}>Samvid AI Assistant</div>
                <div style={{ fontSize: '11.5px', opacity: 0.78 }}>
                  Answers grounded in your document
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(249, 247, 242, 0.14)',
                color: 'var(--text-on-dark)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <XIcon size={16} />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              backgroundColor: 'var(--bg-canvas)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-secondary)' }}>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '14px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px',
                  }}
                >
                  <MessageSquareIcon size={20} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Ask anything about this document
                </div>
                <div style={{ fontSize: '12.5px', marginTop: '4px' }}>
                  Responses use only text found in your uploaded file.
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                }}
              >
                <div style={{ maxWidth: '86%' }}>
                  {msg.role === 'user' ? (
                    <div
                      className="wrap-anywhere"
                      style={{
                        backgroundColor: 'var(--text-primary)',
                        color: 'var(--text-on-dark)',
                        padding: '10px 14px',
                        borderRadius: '16px 16px 4px 16px',
                        fontSize: '13.5px',
                        lineHeight: 1.5,
                      }}
                    >
                      {msg.content}
                    </div>
                  ) : (
                    <div
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-default)',
                        padding: '12px 14px',
                        borderRadius: '16px 16px 16px 4px',
                      }}
                    >
                      <div
                        className="wrap-anywhere"
                        style={{
                          fontSize: '13.5px',
                          color: 'var(--text-primary)',
                          lineHeight: 1.6,
                        }}
                      >
                        {msg.content}
                      </div>
                      {msg.confidence && (
                        <div style={{ marginTop: '8px' }}>
                          <StatusChip
                            tone={msg.confidence === 'high' ? 'closed' : 'pending'}
                            label={`${msg.confidence} confidence`}
                            size="sm"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex' }}>
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-default)',
                    padding: '10px 14px',
                    borderRadius: '16px 16px 16px 4px',
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'center',
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <SparklesIcon size={14} />
                  <span>Reading document…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggested questions */}
          {suggested.length > 0 && !loading && messages.length < 2 && (
            <div
              style={{
                padding: '8px 12px',
                borderTop: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              {suggested.map((q, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => send(q)}
                  style={{
                    textAlign: 'left',
                    fontSize: '12.5px',
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-default)',
                    color: 'var(--text-primary)',
                    padding: '7px 12px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div
            style={{
              padding: '10px 12px',
              borderTop: '1px solid var(--border-default)',
              backgroundColor: 'var(--bg-surface)',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send(input)}
              maxLength={1000}
              placeholder="Ask a question…"
              disabled={loading}
              aria-label="Ask a question about your document"
              style={{
                flex: 1,
                minHeight: '42px',
                fontSize: '13.5px',
                border: '1.5px solid var(--border-default)',
                borderRadius: 'var(--radius-pill)',
                padding: '8px 14px',
                outline: 'none',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="button"
              onClick={() => send(input)}
              disabled={loading || !input.trim()}
              aria-label="Send question"
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'var(--text-primary)',
                color: 'var(--text-on-dark)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                opacity: loading || !input.trim() ? 0.45 : 1,
                flexShrink: 0,
              }}
            >
              <ArrowRightIcon size={17} />
            </button>
          </div>
        </div>
      )}

      {/* Desktop/Tablet launcher is handled consistently by AppShell's bottom-right AI button */}
    </>
  );
};

export default FloatingChat;
