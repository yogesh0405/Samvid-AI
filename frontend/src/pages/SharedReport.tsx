/**
 * Samvid AI — Shared Report Viewer
 * Displays reports shared via secure share links.
 */
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowLeftIcon, Button, Card, FileTextIcon, StateView, StatusChip } from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface SharedReportProps {
  shareToken: string;
}

export default function SharedReport({ shareToken }: SharedReportProps) {
  const [reportUrl, setReportUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/reports/shared/${shareToken}`);
        setReportUrl(res.data.data.reportUrl);
        setExpiresAt(res.data.data.expiresAt);
      } catch (err: any) {
        if (err.response?.status === 410) {
          setError('This share link has expired. Please request a new one from the document owner.');
        } else if (err.response?.status === 404) {
          setError('Report not found. The link may be invalid or the report was deleted.');
        } else {
          setError('Failed to load report. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (shareToken) {
      fetchReport();
    }
  }, [shareToken]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        <div style={{ width: '100%', maxWidth: '460px' }}>
          <StateView
            variant="loading"
            title="Loading shared report…"
            description="Fetching the secure report snapshot."
          />
        </div>
      </div>
    );
  }

  if (error || !reportUrl) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        <div style={{ width: '100%', maxWidth: '480px' }}>
          <StateView
            variant={error ? 'error' : 'empty'}
            title={error ? 'Unable to load report' : 'No report available'}
            description={error || 'The report could not be loaded.'}
            actionLabel="Back to Samvid AI"
            onAction={() => (window.location.href = '/')}
          />
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)' }}>
      <header className="app-topbar">
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '12px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileTextIcon size={20} />
            <span className="font-display" style={{ fontSize: '22px' }}>
              Shared Legal Report
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {expiresAt && (
              <StatusChip
                tone="pending"
                size="sm"
                label={`Expires ${new Date(expiresAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}`}
              />
            )}
            <Button variant="primary" size="sm" onClick={() => window.print()}>
              Print / Save PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => (window.location.href = '/')}
              leftIcon={<ArrowLeftIcon size={15} />}
            >
              Home
            </Button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        <Card padding="none" style={{ overflow: 'hidden' }}>
          <iframe
            src={reportUrl}
            style={{
              width: '100%',
              height: '78vh',
              border: 'none',
              display: 'block',
            }}
            title="Shared Report"
          />
        </Card>

        <footer
          style={{
            marginTop: '24px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: '12.5px',
          }}
        >
          This report is provided for informational purposes only and is not a substitute for professional legal advice.
        </footer>
      </main>
    </div>
  );
}
