/**
 * Samvid AI — Court Date Tracker
 * Extracts deadlines and exports them to Google Calendar.
 */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getRiskConfig } from '../utils';
import {
  ArrowLeftIcon,
  Button,
  CalendarIcon,
  CaseCard,
  CheckIcon,
  StateView,
} from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface CourtDateTrackerProps {
  documentId: string;
  onBack: () => void;
}

interface Deadline {
  description: string;
  date_or_period: string;
  consequence: string | null;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

function generateGoogleCalendarUrl(title: string, date: string, description: string): string {
  const cleanDate = date.replace(/[^0-9]/g, '');
  let formattedDate = '';
  if (cleanDate.length === 8) {
    formattedDate = cleanDate;
  } else {
    const d = new Date(date);
    if (!isNaN(d.getTime())) {
      formattedDate = d.toISOString().replace(/[-:]/g, '').split('T')[0];
    }
  }
  if (!formattedDate) return '';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `[Samvid AI] ${title}`,
    dates: `${formattedDate}/${formattedDate}`,
    details: description || 'Legal deadline from Samvid AI analysis',
    location: 'Court',
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export default function CourtDateTracker({ documentId, onBack }: CourtDateTrackerProps) {
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [docType, setDocType] = useState('');
  const [loading, setLoading] = useState(Boolean(documentId));
  const [exported, setExported] = useState<string[]>([]);

  useEffect(() => {
    if (!documentId) {
      setLoading(false);
      return;
    }
    axios
      .get(`${BASE_URL}/documents/${documentId}/results`)
      .then((res) => {
        const analysis = res.data.data?.analysis;
        setDeadlines(analysis?.deadlines || []);
        setDocType(analysis?.document_type_detected || 'Document');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [documentId]);

  const exportToCalendar = (dl: Deadline) => {
    const url = generateGoogleCalendarUrl(dl.description, dl.date_or_period, dl.consequence || '');
    if (url) {
      window.open(url, '_blank');
      setExported((prev) => [...prev, dl.description]);
    } else {
      alert('Could not parse date format. Please add manually to your calendar.');
    }
  };

  const exportAll = () => {
    deadlines.forEach((dl) => exportToCalendar(dl));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <Button variant="outline" size="sm" onClick={onBack} leftIcon={<ArrowLeftIcon size={15} />}>
          Back to Overview
        </Button>
        {docType && <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{docType}</span>}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 className="font-display" style={{ fontSize: 'clamp(26px, 3.5vw, 34px)', lineHeight: 1.12 }}>
            Court Date Tracker
          </h1>
          <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Important hearings and filing deadlines extracted from your document
          </p>
        </div>

        {!loading && deadlines.length > 0 && (
          <Button
            variant="primary"
            size="sm"
            onClick={exportAll}
            leftIcon={<CalendarIcon size={15} />}
          >
            Export All to Calendar
          </Button>
        )}
      </div>

      {loading && <StateView variant="loading" title="Loading deadlines…" />}

      {!loading && deadlines.length === 0 && (
        <StateView
          variant="empty"
          icon={<CalendarIcon size={22} />}
          title="No court dates or deadlines found"
          description={
            documentId
              ? 'No explicit hearing dates or deadlines were detected in this document.'
              : 'Upload and analyze a legal document to extract court dates and calendar reminders.'
          }
        />
      )}

      {!loading && deadlines.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {deadlines.map((dl, i) => {
            const cfg = getRiskConfig(dl.priority);
            const isExported = exported.includes(dl.description);
            return (
              <CaseCard
                key={i}
                title={dl.description}
                subtitle={dl.consequence ? `If missed: ${dl.consequence}` : undefined}
                meta={dl.date_or_period}
                statusTone={cfg.tone}
                statusLabel={cfg.label}
                footer={
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      variant={isExported ? 'secondary' : 'outline'}
                      size="sm"
                      onClick={() => exportToCalendar(dl)}
                      leftIcon={isExported ? <CheckIcon size={14} /> : <CalendarIcon size={14} />}
                    >
                      {isExported ? 'Added to Calendar' : 'Add to Google Calendar'}
                    </Button>
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
