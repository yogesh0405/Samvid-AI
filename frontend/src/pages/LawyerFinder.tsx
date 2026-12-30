/**
 * Samvid AI — Lawyer Finder
 * Reference 2 layout restyled in Reference 1's theme + desktop consultation dossier panel.
 */
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  Button,
  Card,
  CheckIcon,
  FilterChip,
  LawyerCard,
  LawyerProfile,
  MapPinIcon,
  MessageSquareIcon,
  Modal,
  PhoneIcon,
  SearchBar,
  Select,
  StarIcon,
  StateView,
  StatusChip,
  UsersIcon,
} from '../components/ui';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

interface LawyerFinderProps {
  documentId: string;
  onBack: () => void;
}

const LAWYER_DATABASE: LawyerProfile[] = [
  { name: 'Adv. Priya Sharma', specialization: ['Criminal Law', 'Bail Applications'], city: 'Mumbai', phone: '+91 98200 12345', experience: '12 years', languages: ['Hindi', 'English', 'Marathi'], rating: 4.8, reviews: 124, fee: '₹2,000-5,000/hr', verified: true, barId: 'MH/2012/4521' },
  { name: 'Adv. Rajesh Mehta', specialization: ['Property Law', 'Real Estate'], city: 'Mumbai', phone: '+91 98200 23456', experience: '18 years', languages: ['Hindi', 'English', 'Gujarati'], rating: 4.7, reviews: 89, fee: '₹3,000-8,000/hr', verified: true, barId: 'MH/2006/1234' },
  { name: 'Adv. Vikram Joshi', specialization: ['Criminal Law', 'FIR', 'Criminal Defense'], city: 'Mumbai', phone: '+91 98200 45678', experience: '22 years', languages: ['Hindi', 'Marathi', 'English'], rating: 4.9, reviews: 210, fee: '₹5,000-15,000/hr', verified: true, barId: 'MH/2002/0987' },
  { name: 'Adv. Ananya Singh', specialization: ['Criminal Law', 'Bail Applications', 'Criminal Defense'], city: 'Delhi', phone: '+91 98100 12345', experience: '15 years', languages: ['Hindi', 'English', 'Punjabi'], rating: 4.9, reviews: 198, fee: '₹3,000-8,000/hr', verified: true, barId: 'DL/2009/5678' },
  { name: 'Adv. Mohit Kapoor', specialization: ['Property Law', 'Civil Law'], city: 'Delhi', phone: '+91 98100 23456', experience: '11 years', languages: ['Hindi', 'English'], rating: 4.5, reviews: 76, fee: '₹2,000-6,000/hr', verified: true },
  { name: 'Adv. Ritu Gupta', specialization: ['Family Law', 'Domestic Violence', 'Criminal Law'], city: 'Delhi', phone: '+91 98100 34567', experience: '8 years', languages: ['Hindi', 'English'], rating: 4.7, reviews: 134, fee: '₹1,500-4,000/hr', verified: true, barId: 'DL/2016/2345' },
  { name: 'Adv. Suresh Pandey', specialization: ['Labour Law', 'Consumer Law', 'Banking Law'], city: 'Delhi', phone: '+91 98100 45678', experience: '20 years', languages: ['Hindi', 'English', 'Bengali'], rating: 4.8, reviews: 167, fee: '₹4,000-10,000/hr', verified: true },
  { name: 'Adv. Kavitha Reddy', specialization: ['Criminal Law', 'Bail Applications'], city: 'Bangalore', phone: '+91 98400 12345', experience: '10 years', languages: ['Kannada', 'English', 'Telugu'], rating: 4.7, reviews: 89, fee: '₹2,000-5,000/hr', verified: true },
  { name: 'Adv. Ramesh Naidu', specialization: ['Property Law', 'Real Estate', 'Civil Law'], city: 'Bangalore', phone: '+91 98400 23456', experience: '16 years', languages: ['Kannada', 'Telugu', 'English'], rating: 4.6, reviews: 112, fee: '₹2,500-7,000/hr', verified: true, barId: 'KA/2008/3456' },
  { name: 'Adv. Murugan Pillai', specialization: ['Criminal Law', 'Criminal Defense'], city: 'Chennai', phone: '+91 98440 12345', experience: '25 years', languages: ['Tamil', 'English'], rating: 4.9, reviews: 245, fee: '₹3,000-10,000/hr', verified: true, barId: 'TN/1999/1111' },
  { name: 'Adv. Lakshmi Venkat', specialization: ['Property Law', 'Civil Law', 'Registration'], city: 'Chennai', phone: '+91 98440 23456', experience: '13 years', languages: ['Tamil', 'English', 'Telugu'], rating: 4.7, reviews: 98, fee: '₹2,000-5,000/hr', verified: true },
  { name: 'Adv. Abhishek Deshpande', specialization: ['Criminal Law', 'Bail Applications', 'FIR'], city: 'Pune', phone: '+91 98220 12345', experience: '14 years', languages: ['Marathi', 'Hindi', 'English'], rating: 4.8, reviews: 143, fee: '₹2,000-6,000/hr', verified: true, barId: 'MH/2010/7890' },
  { name: 'Adv. Sneha Kulkarni', specialization: ['Property Law', 'Real Estate', 'Civil Law'], city: 'Pune', phone: '+91 98220 23456', experience: '11 years', languages: ['Marathi', 'Hindi', 'English'], rating: 4.6, reviews: 87, fee: '₹1,500-4,500/hr', verified: true },
  { name: 'Adv. Srinivas Rao', specialization: ['Criminal Law', 'Criminal Defense', 'Bail Applications'], city: 'Hyderabad', phone: '+91 98490 12345', experience: '19 years', languages: ['Telugu', 'Hindi', 'English'], rating: 4.8, reviews: 176, fee: '₹2,500-7,000/hr', verified: true },
  { name: 'Adv. Debasis Ghosh', specialization: ['Criminal Law', 'FIR', 'Criminal Defense'], city: 'Kolkata', phone: '+91 98300 12345', experience: '17 years', languages: ['Bengali', 'Hindi', 'English'], rating: 4.7, reviews: 134, fee: '₹2,000-6,000/hr', verified: true },
  { name: 'Adv. Gurpreet Singh', specialization: ['Criminal Law', 'Bail Applications', 'Criminal Defense'], city: 'Chandigarh', phone: '+91 98150 12345', experience: '16 years', languages: ['Punjabi', 'Hindi', 'English'], rating: 4.8, reviews: 121, fee: '₹2,000-6,000/hr', verified: true, barId: 'PB/2008/4567' },
  { name: 'Adv. Bhavesh Patel', specialization: ['Criminal Law', 'Criminal Defense'], city: 'Ahmedabad', phone: '+91 98250 12345', experience: '20 years', languages: ['Gujarati', 'Hindi', 'English'], rating: 4.8, reviews: 156, fee: '₹2,500-7,000/hr', verified: true },
  { name: 'Adv. Meera Shah', specialization: ['Property Law', 'Real Estate', 'Banking Law'], city: 'Ahmedabad', phone: '+91 98250 23456', experience: '13 years', languages: ['Gujarati', 'Hindi', 'English'], rating: 4.6, reviews: 94, fee: '₹2,000-5,000/hr', verified: true },
  { name: 'Adv. Rakesh Sharma', specialization: ['Criminal Law', 'Bail Applications'], city: 'Jaipur', phone: '+91 98290 12345', experience: '15 years', languages: ['Hindi', 'English'], rating: 4.7, reviews: 108, fee: '₹1,500-5,000/hr', verified: true },
  { name: 'Adv. Anil Kumar Verma', specialization: ['Criminal Law', 'Criminal Defense', 'FIR'], city: 'Lucknow', phone: '+91 98390 12345', experience: '22 years', languages: ['Hindi', 'English', 'Urdu'], rating: 4.8, reviews: 189, fee: '₹2,000-6,000/hr', verified: true },
  { name: 'Adv. Nilesh Patil', specialization: ['Labour Law', 'Employment Law'], city: 'Pune', phone: '+91 98220 56789', experience: '8 years', languages: ['Marathi', 'Hindi', 'English'], rating: 4.5, reviews: 56, fee: '₹1,500-3,500/hr', verified: true },
  { name: 'Adv. Padma Sharma', specialization: ['Property Law', 'Civil Law'], city: 'Hyderabad', phone: '+91 98490 23456', experience: '12 years', languages: ['Telugu', 'Hindi', 'Urdu'], rating: 4.6, reviews: 93, fee: '₹2,000-5,000/hr', verified: true },
  { name: 'Adv. Deepa Krishnan', specialization: ['Labour Law', 'Employment Law'], city: 'Bangalore', phone: '+91 98400 34567', experience: '7 years', languages: ['Kannada', 'English', 'Tamil'], rating: 4.5, reviews: 54, fee: '₹1,500-3,500/hr', verified: true },
  { name: 'Adv. Harpreet Kaur', specialization: ['Property Law', 'Civil Law', 'NRI Legal'], city: 'Chandigarh', phone: '+91 98150 23456', experience: '11 years', languages: ['Punjabi', 'Hindi', 'English'], rating: 4.7, reviews: 89, fee: '₹1,500-4,500/hr', verified: true },
];

const PRACTICE_AREAS: Record<string, string[]> = {
  'Arrest Warrant': ['Criminal Law', 'Bail Applications', 'Criminal Defense', 'FIR'],
  'Rental Agreement': ['Property Law', 'Civil Law', 'Consumer Law'],
  'Employment Contract': ['Labour Law', 'Employment Law'],
  'Loan Agreement': ['Banking Law', 'Consumer Law', 'Civil Law'],
  'Sale Deed': ['Property Law', 'Real Estate', 'Registration'],
  Default: ['Criminal Law', 'Property Law', 'Civil Law', 'Labour Law', 'Family Law', 'Banking Law'],
};

const FREE_AID = [
  { name: 'NALSA Helpline', phone: '15100', desc: 'National Legal Services Authority — Free legal aid for eligible citizens', hours: '24/7' },
  { name: 'State Legal Services', phone: '1800-11-0031', desc: 'Free at state level — SC/ST, women, children, disabled persons', hours: '9AM-6PM' },
  { name: 'Women Helpline', phone: '181', desc: 'Free legal help for women facing domestic violence or harassment', hours: '24/7' },
  { name: 'Child Helpline', phone: '1098', desc: 'Free legal aid for children in need of protection', hours: '24/7' },
];

const CITIES = [...new Set(LAWYER_DATABASE.map((l) => l.city))].sort();

function getInitials(name: string): string {
  const cleaned = name.replace(/^Adv\.\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function LawyerFinder({ documentId, onBack }: LawyerFinderProps) {
  const [docType, setDocType] = useState('Default');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'experience'>('rating');
  const [activeTab, setActiveTab] = useState<'find' | 'free'>('find');
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerProfile | null>(LAWYER_DATABASE[2]);
  const [mobileModalLawyer, setMobileModalLawyer] = useState<LawyerProfile | null>(null);

  useEffect(() => {
    if (!documentId) return;
    axios
      .get(`${BASE_URL}/documents/${documentId}/results`)
      .then((res) => {
        const detected = res.data.data?.analysis?.document_type_detected || 'Default';
        setDocType(detected);
        const areas = PRACTICE_AREAS[detected] || PRACTICE_AREAS.Default;
        if (areas[0]) setSelectedArea(areas[0]);
      })
      .catch(() => {});
  }, [documentId]);

  const areas = PRACTICE_AREAS[docType] || PRACTICE_AREAS.Default;

  const results = useMemo(() => {
    let filtered = [...LAWYER_DATABASE];
    if (selectedCity) {
      filtered = filtered.filter((l) => l.city === selectedCity);
    }
    if (selectedArea) {
      filtered = filtered.filter((l) =>
        l.specialization.some(
          (s) =>
            s.toLowerCase().includes(selectedArea.toLowerCase()) ||
            selectedArea.toLowerCase().includes(s.toLowerCase())
        )
      );
    }
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.specialization.some((s) => s.toLowerCase().includes(q)) ||
          l.languages.some((lang) => lang.toLowerCase().includes(q))
      );
    }
    return filtered.sort((a, b) => {
      if (sortBy === 'reviews') return b.reviews - a.reviews;
      if (sortBy === 'experience') return parseInt(b.experience, 10) - parseInt(a.experience, 10);
      return b.rating - a.rating;
    });
  }, [selectedCity, selectedArea, searchTerm, sortBy]);

  const activeAdvocate =
    selectedLawyer && results.some((l) => l.name === selectedLawyer.name)
      ? selectedLawyer
      : results[0] || null;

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
        {docType !== 'Default' && (
          <StatusChip tone="active" label={`Matched to ${docType}`} size="sm" />
        )}
      </div>

      <div>
        <h1 className="font-display" style={{ fontSize: 'clamp(26px, 3.5vw, 34px)', lineHeight: 1.12 }}>
          Find an Advocate
        </h1>
        <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Verified practitioners across India and constitutional free legal aid helplines
        </p>
      </div>

      {/* Primary Mode Switch */}
      <div className="chip-scroll-row" role="tablist" aria-label="Legal support options">
        <FilterChip
          role="tab"
          aria-selected={activeTab === 'find'}
          active={activeTab === 'find'}
          count={LAWYER_DATABASE.length}
          onClick={() => setActiveTab('find')}
        >
          Advocate Directory
        </FilterChip>
        <FilterChip
          role="tab"
          aria-selected={activeTab === 'free'}
          active={activeTab === 'free'}
          count={FREE_AID.length}
          onClick={() => setActiveTab('free')}
        >
          Free Legal Aid
        </FilterChip>
      </div>

      {activeTab === 'find' && (
        <>
          <Card padding="md" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search advocate name, city, language, or practice area…"
              ariaLabel="Search lawyers"
            />

            {/* Reference 2 horizontal practice-area chip strip */}
            <div className="chip-scroll-row" role="group" aria-label="Practice area filter">
              <FilterChip
                active={selectedArea === ''}
                onClick={() => setSelectedArea('')}
                style={{ minHeight: '34px', fontSize: '12.5px' }}
              >
                All Areas
              </FilterChip>
              {areas.map((area) => (
                <FilterChip
                  key={area}
                  active={selectedArea === area}
                  onClick={() => setSelectedArea((prev) => (prev === area ? '' : area))}
                  style={{ minHeight: '34px', fontSize: '12.5px' }}
                >
                  {area}
                </FilterChip>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: '1 1 200px', maxWidth: '280px' }}>
                <Select
                  label="City"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  <option value="">All cities ({CITIES.length})</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                {(
                  [
                    { id: 'rating', label: 'Highest Rated' },
                    { id: 'reviews', label: 'Most Reviewed' },
                    { id: 'experience', label: 'Most Experienced' },
                  ] as const
                ).map((opt) => (
                  <FilterChip
                    key={opt.id}
                    active={sortBy === opt.id}
                    onClick={() => setSortBy(opt.id)}
                    style={{ minHeight: '36px', fontSize: '12.5px' }}
                  >
                    {opt.label}
                  </FilterChip>
                ))}

                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    `${selectedArea || areas[0]} lawyer ${selectedCity || 'India'} verified`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="samvid-btn samvid-btn--outline samvid-btn--sm"
                >
                  <span>Google Search</span>
                  <ArrowUpRightIcon size={14} />
                </a>
              </div>
            </div>
          </Card>

          <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Showing {results.length} verified advocate{results.length === 1 ? '' : 's'}
          </div>

          {results.length === 0 ? (
            <StateView
              variant="empty"
              icon={<UsersIcon size={22} />}
              title="No advocates matched your filters"
              description="Try clearing the city or practice area filter to see more results."
              actionLabel="Reset Filters"
              onAction={() => {
                setSelectedCity('');
                setSelectedArea('');
                setSearchTerm('');
              }}
            />
          ) : (
            <div className="grid-workbench advocates-workbench">
              {/* Left Pane: Advocate Cards */}
              <div
                className="advocates-list-pane"
                style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}
              >
                {results.map((lawyer) => (
                  <LawyerCard
                    key={`${lawyer.name}-${lawyer.phone}`}
                    lawyer={lawyer}
                    selected={activeAdvocate?.name === lawyer.name}
                    onSelect={() => {
                      setSelectedLawyer(lawyer);
                      if (window.innerWidth < 1024) {
                        setMobileModalLawyer(lawyer);
                      }
                    }}
                  />
                ))}
              </div>

              {/* Right Pane: Sticky & Scrollable Desktop Advocate Dossier */}
              {activeAdvocate && (
                <aside className="workbench-inspector desktop-only-dossier">
                  <Card padding="lg" style={{ boxShadow: 'var(--shadow-sm)' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        paddingBottom: '16px',
                        borderBottom: '1px solid var(--border-default)',
                        marginBottom: '16px',
                      }}
                    >
                      <div
                        style={{
                          width: '56px',
                          height: '56px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--bg-subtle)',
                          border: '1px solid var(--border-default)',
                          fontFamily: 'var(--font-display)',
                          fontSize: '20px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(activeAdvocate.name)}
                      </div>

                      <div style={{ minWidth: 0, flex: 1 }}>
                        <h2 className="font-display wrap-anywhere" style={{ fontSize: '24px', lineHeight: 1.15 }}>
                          {activeAdvocate.name}
                        </h2>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          {activeAdvocate.experience} experience · {activeAdvocate.city}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        marginBottom: '16px',
                      }}
                    >
                      {activeAdvocate.verified && (
                        <StatusChip
                          tone="closed"
                          label={
                            activeAdvocate.barId
                              ? `Bar Verified · ${activeAdvocate.barId}`
                              : 'Bar Verified'
                          }
                          size="sm"
                          icon={<CheckIcon size={12} />}
                        />
                      )}
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '13.5px', fontWeight: 700 }}>
                        <span style={{ color: 'var(--accent-amber)', display: 'inline-flex' }}>
                          <StarIcon size={15} />
                        </span>
                        <span>{activeAdvocate.rating.toFixed(1)}</span>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                          ({activeAdvocate.reviews})
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        padding: '14px 16px',
                        borderRadius: '14px',
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-default)',
                        marginBottom: '18px',
                        fontSize: '13.5px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Practice Focus
                        </div>
                        <div style={{ fontWeight: 600, marginTop: '3px' }}>
                          {activeAdvocate.specialization.join(' · ')}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Languages Spoken
                        </div>
                        <div style={{ fontWeight: 600, marginTop: '3px' }}>
                          {activeAdvocate.languages.join(', ')}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Consultation Fee
                        </div>
                        <div style={{ fontWeight: 700, marginTop: '3px' }}>
                          {activeAdvocate.fee}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <a
                        href={`tel:${activeAdvocate.phone}`}
                        className="samvid-btn samvid-btn--primary"
                        style={{ width: '100%' }}
                      >
                        <PhoneIcon size={15} />
                        <span>Call {activeAdvocate.phone}</span>
                      </a>
                      <a
                        href={`https://wa.me/${activeAdvocate.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="samvid-btn samvid-btn--outline"
                        style={{ width: '100%' }}
                      >
                        <MessageSquareIcon size={15} />
                        <span>Message on WhatsApp</span>
                      </a>
                    </div>
                  </Card>
                </aside>
              )}
            </div>
          )}
        </>
      )}

      {activeTab === 'free' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Card
            padding="md"
            style={{
              backgroundColor: 'var(--status-active-bg)',
              borderColor: 'var(--status-active-border)',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
              Right to Free Legal Aid — Article 39A
            </div>
            <p style={{ fontSize: '13.5px', lineHeight: 1.6 }}>
              Under Article 39A of the Constitution of India, eligible citizens—including women, children, SC/ST members, persons with disabilities, persons in custody, and individuals earning below ₹1 lakh/year—are entitled to free legal aid.
            </p>
          </Card>

          <Card padding="none" style={{ overflow: 'hidden' }}>
            {FREE_AID.map((aid, idx) => (
              <div
                key={aid.phone}
                style={{
                  padding: '16px 20px',
                  borderBottom: idx < FREE_AID.length - 1 ? '1px solid var(--border-default)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: '15.5px' }}>{aid.name}</span>
                    <StatusChip tone="closed" label={aid.hours} size="sm" />
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {aid.desc}
                  </p>
                </div>

                <a
                  href={`tel:${aid.phone}`}
                  className="samvid-btn samvid-btn--primary samvid-btn--sm"
                >
                  <PhoneIcon size={14} />
                  <span>Call {aid.phone}</span>
                </a>
              </div>
            ))}
          </Card>

          <Card padding="md">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>
                  District Legal Services Authority (DLSA)
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  Every district court houses a Legal Services Authority counter offering free counsel and assistance.
                </p>
              </div>
              <a
                href="https://nalsa.gov.in/lsas"
                target="_blank"
                rel="noreferrer"
                className="samvid-btn samvid-btn--outline samvid-btn--sm"
              >
                <span>Find District LSA</span>
                <ArrowUpRightIcon size={14} />
              </a>
            </div>
          </Card>
        </div>
      )}

      {/* Mobile / Tablet Lawyer Details Modal */}
      <Modal
        open={Boolean(mobileModalLawyer)}
        onClose={() => setMobileModalLawyer(null)}
        title={mobileModalLawyer?.name || 'Advocate Profile'}
        description={
          mobileModalLawyer
            ? `${mobileModalLawyer.experience} experience · ${mobileModalLawyer.city}${
                mobileModalLawyer.barId ? ` · Bar ID ${mobileModalLawyer.barId}` : ''
              }`
            : undefined
        }
        footer={
          mobileModalLawyer ? (
            <>
              <a
                href={`https://wa.me/${mobileModalLawyer.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="samvid-btn samvid-btn--outline samvid-btn--sm"
              >
                <MessageSquareIcon size={14} />
                <span>WhatsApp</span>
              </a>
              <a
                href={`tel:${mobileModalLawyer.phone}`}
                className="samvid-btn samvid-btn--primary samvid-btn--sm"
              >
                <PhoneIcon size={14} />
                <span>Call {mobileModalLawyer.phone}</span>
              </a>
            </>
          ) : null
        }
      >
        {mobileModalLawyer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px' }}>
            <div>
              <strong>Practice Areas:</strong> {mobileModalLawyer.specialization.join(', ')}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPinIcon size={15} />
              <span>{mobileModalLawyer.city}</span>
            </div>
            <div>
              <strong>Languages:</strong> {mobileModalLawyer.languages.join(', ')}
            </div>
            <div>
              <strong>Fee Range:</strong> {mobileModalLawyer.fee}
            </div>
            <div>
              <strong>Rating:</strong> {mobileModalLawyer.rating} / 5 ({mobileModalLawyer.reviews} reviews)
            </div>
          </div>
        )}
      </Modal>

      <style>{`
        .desktop-only-dossier {
          display: none;
        }
        @media (min-width: 1024px) {
          .desktop-only-dossier {
            display: block;
          }
          .advocates-list-pane {
            max-height: calc(100vh - var(--topbar-height) - 80px);
            overflow-y: auto;
            padding-right: 6px;
            scrollbar-width: thin;
            scrollbar-color: var(--border-strong) transparent;
          }
        }
      `}</style>
    </div>
  );
}
