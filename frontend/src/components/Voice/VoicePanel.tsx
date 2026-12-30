/**
 * Samvid AI — Voice Explanation Panel
 * Generates and plays audio explanations via AWS Polly.
 */
import React, { useRef, useState, useEffect } from 'react';
import { SUPPORTED_LANGUAGES, LanguageCode, VoiceRecord } from '../../types';
import { formatDuration } from '../../utils';
import {
  Button,
  Card,
  DownloadIcon,
  PauseIcon,
  PlayIcon,
  Select,
  StateView,
  VolumeIcon,
} from '../ui';

interface VoicePanelProps {
  documentId: string | null;
  activeLanguage: LanguageCode;
  voiceRecord: VoiceRecord | null;
  isLoading: boolean;
  error: string | null;
  onGenerate: (languageCode: LanguageCode) => void;
}

const VoicePanel: React.FC<VoicePanelProps> = ({
  documentId,
  activeLanguage,
  voiceRecord,
  isLoading,
  error,
  onGenerate,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(
    ['en', 'hi', 'mr'].includes(activeLanguage) ? activeLanguage : 'en'
  );

  useEffect(() => {
    if (['en', 'hi', 'mr'].includes(activeLanguage)) {
      setSelectedLang(activeLanguage);
    }
  }, [activeLanguage]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
  }, [voiceRecord]);

  const handlePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!documentId) return null;

  return (
    <Card padding="none" style={{ overflow: 'hidden' }}>
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-default)',
        }}
      >
        <h3
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: '15.5px',
            color: 'var(--text-primary)',
          }}
        >
          Voice Explanation
        </h3>
        <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
          Listen to an audio summary in English, Hindi, or Marathi
        </p>
      </div>

      <div style={{ padding: '16px 20px' }}>
        <div
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'stretch',
            marginBottom: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 150px' }}>
            <Select
              aria-label="Audio language"
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value as LanguageCode)}
              disabled={isLoading}
            >
              {SUPPORTED_LANGUAGES.filter((l) => ['en', 'hi', 'mr'].includes(l.code)).map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </Select>
          </div>

          <Button
            variant="primary"
            loading={isLoading}
            onClick={() => onGenerate(selectedLang)}
            leftIcon={!isLoading ? <VolumeIcon size={16} /> : undefined}
          >
            {isLoading ? 'Generating…' : 'Generate Audio'}
          </Button>
        </div>

        {isLoading && (
          <StateView
            variant="loading"
            title="Generating audio…"
            description="Synthesizing voice explanation. This may take up to 30 seconds."
          />
        )}

        {error && !isLoading && (
          <StateView variant="error" title="Voice generation failed" description={error} />
        )}

        {voiceRecord && !isLoading && (
          <div>
            <audio
              ref={audioRef}
              src={voiceRecord.audio_url}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={handleEnded}
              style={{ display: 'none' }}
            />

            <div
              style={{
                backgroundColor: 'var(--text-primary)',
                borderRadius: '16px',
                padding: '16px',
                color: 'var(--text-on-dark)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '14px',
                }}
              >
                <button
                  type="button"
                  onClick={handlePlay}
                  aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-amber)',
                    border: 'none',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="truncate-1" style={{ fontWeight: 700, fontSize: '14.5px' }}>
                    {voiceRecord.language_name} Explanation
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.78, marginTop: '2px' }}>
                    Voice: {voiceRecord.voice_id}
                    {voiceRecord.duration_estimate_seconds && (
                      <span> · ~{formatDuration(voiceRecord.duration_estimate_seconds)}</span>
                    )}
                  </div>
                </div>

                <a
                  href={voiceRecord.audio_url}
                  download="samvid-explanation.mp3"
                  aria-label="Download audio"
                  title="Download audio"
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(249, 247, 242, 0.14)',
                    color: 'var(--text-on-dark)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    flexShrink: 0,
                  }}
                >
                  <DownloadIcon size={16} />
                </a>
              </div>

              <div>
                <input
                  type="range"
                  aria-label="Audio seek"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  style={{
                    width: '100%',
                    height: '4px',
                    appearance: 'none',
                    background: `linear-gradient(to right, var(--accent-amber) ${progressPercent}%, rgba(249, 247, 242, 0.22) ${progressPercent}%)`,
                    borderRadius: 'var(--radius-pill)',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                />
                <div
                  className="tabular-nums"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11.5px',
                    opacity: 0.75,
                    marginTop: '6px',
                  }}
                >
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: '8px',
                fontSize: '11.5px',
                color: 'var(--text-secondary)',
                textAlign: 'center',
              }}
            >
              Audio link expires in 1 hour
            </div>
          </div>
        )}

        {!voiceRecord && !isLoading && !error && (
          <div
            style={{
              padding: '14px',
              borderRadius: '12px',
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-default)',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
            }}
          >
            Select a language above and click <strong>Generate Audio</strong> to play or download a spoken summary.
          </div>
        )}
      </div>
    </Card>
  );
};

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default VoicePanel;
