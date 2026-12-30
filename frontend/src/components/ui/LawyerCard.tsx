/**
 * Samvid AI — Lawyer Profile Card
 * Reference 2 layout restyled in Reference 1's warm ivory & espresso palette (no blue gradient).
 */
import React from 'react';
import { Card } from './Card';
import { StatusChip } from './Chip';
import { CheckIcon, MapPinIcon, PhoneIcon, StarIcon, MessageSquareIcon } from './Icons';

export interface LawyerProfile {
  name: string;
  specialization: string[];
  city: string;
  phone: string;
  experience: string;
  languages: string[];
  rating: number;
  reviews: number;
  fee: string;
  verified: boolean;
  barId?: string;
}

export interface LawyerCardProps {
  lawyer: LawyerProfile;
  onSelect?: () => void;
  selected?: boolean;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^Adv\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const LawyerCard: React.FC<LawyerCardProps> = ({
  lawyer,
  onSelect,
  selected = false,
}) => {
  const whatsappUrl = `https://wa.me/${lawyer.phone.replace(/[^0-9]/g, '')}`;
  const interactive = Boolean(onSelect);

  return (
    <Card
      interactive={interactive}
      padding="md"
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={interactive ? selected : undefined}
      onClick={
        interactive
          ? (e) => {
              if ((e.target as HTMLElement).closest('a, button')) return;
              onSelect?.();
            }
          : undefined
      }
      onKeyDown={
        interactive
          ? (e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect?.();
              }
            }
          : undefined
      }
      style={{
        cursor: interactive ? 'pointer' : undefined,
        borderColor: selected ? 'var(--text-primary)' : 'var(--border-default)',
        backgroundColor: selected ? 'var(--bg-surface-warm)' : 'var(--bg-surface)',
        boxShadow: selected ? 'var(--shadow-md)' : 'var(--shadow-xs)',
      }}
    >
      {/* Top row: Avatar, Name/Experience, Rating */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 200px' }}>
          <div
            aria-hidden="true"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-display)',
              fontSize: '17px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {getInitials(lawyer.name)}
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              className="truncate-1"
              style={{
                fontWeight: 700,
                fontSize: '16px',
                color: 'var(--text-primary)',
              }}
            >
              {lawyer.name}
            </div>
            <div
              className="wrap-anywhere"
              style={{
                fontSize: '12.5px',
                color: 'var(--text-secondary)',
                marginTop: '2px',
              }}
            >
              {lawyer.experience} exp.
              {lawyer.barId ? ` · Bar ${lawyer.barId}` : ''}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ color: 'var(--accent-amber)', display: 'inline-flex' }}>
              <StarIcon size={14} />
            </span>
            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
              {lawyer.rating.toFixed(1)}
            </span>
          </div>
          <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
            ({lawyer.reviews} reviews)
          </span>
        </div>
      </div>

      {/* Practice area & Verified chips */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          marginTop: '14px',
        }}
      >
        {lawyer.specialization.map((spec) => (
          <span
            key={spec}
            style={{
              fontSize: '12px',
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--bg-subtle)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-default)',
            }}
          >
            {spec}
          </span>
        ))}
        {lawyer.verified && (
          <StatusChip tone="closed" label="Verified" size="sm" icon={<CheckIcon size={12} />} />
        )}
      </div>

      {/* Location & Languages */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '12px',
          fontSize: '12.5px',
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <MapPinIcon size={14} />
          {lawyer.city}
        </span>
        <span className="wrap-anywhere">Languages: {lawyer.languages.join(', ')}</span>
      </div>

      {/* Bottom row: Consultation fee + Action pills (Reference 2 layout) */}
      <div
        style={{
          marginTop: '14px',
          paddingTop: '14px',
          borderTop: '1px solid var(--border-default)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {lawyer.fee}
          </div>
          <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
            Consultation estimate
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {onSelect && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="samvid-btn samvid-btn--outline samvid-btn--sm"
            >
              Details
            </button>
          )}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="samvid-btn samvid-btn--outline samvid-btn--sm"
          >
            <MessageSquareIcon size={14} />
            <span>WhatsApp</span>
          </a>
          <a
            href={`tel:${lawyer.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="samvid-btn samvid-btn--primary samvid-btn--sm"
          >
            <PhoneIcon size={14} />
            <span>Call</span>
          </a>
        </div>
      </div>
    </Card>
  );
};
