/**
 * Samvid AI — Upload Component
 * Quiet, uncluttered document intake dropzone.
 */
import React, { useState, useRef, useCallback, useEffect, DragEvent, ChangeEvent } from 'react';
import { DOCUMENT_TYPE_OPTIONS, formatFileSize, validateFile } from '../../utils';
import { Button, Select, StateView, UploadIcon, FileTextIcon, XIcon } from '../ui';

interface UploadAreaProps {
  onSubmit: (file: File, documentType: string) => void;
  isProcessing: boolean;
  uploadProgress: number;
  statusMessage: string;
  error: string | null;
  selectedDocumentType?: string;
}

const UploadArea: React.FC<UploadAreaProps> = ({
  onSubmit,
  isProcessing,
  uploadProgress,
  statusMessage,
  error,
  selectedDocumentType,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState(selectedDocumentType || '');
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedDocumentType !== undefined) {
      setDocumentType(selectedDocumentType);
    }
  }, [selectedDocumentType]);

  const handleFile = useCallback((file: File) => {
    const err = validateFile(file);
    if (err) {
      setFileError(err);
      setSelectedFile(null);
    } else {
      setFileError(null);
      setSelectedFile(file);
    }
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleSubmit = () => {
    if (selectedFile && !isProcessing) {
      onSubmit(selectedFile, documentType);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        disabled={isProcessing}
      />

      {selectedFile ? (
        <div
          style={{
            border: '1px solid var(--border-strong)',
            borderRadius: '14px',
            padding: '14px 16px',
            backgroundColor: 'var(--bg-canvas)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 200px' }}>
            <span style={{ color: 'var(--text-primary)', display: 'inline-flex', flexShrink: 0 }}>
              <FileTextIcon size={20} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div
                className="truncate-1"
                style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}
              >
                {selectedFile.name}
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '1px' }}>
                {formatFileSize(selectedFile.size)}
              </div>
            </div>
          </div>

          {!isProcessing && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                Change file
              </Button>
              <button
                type="button"
                aria-label="Remove selected file"
                onClick={() => setSelectedFile(null)}
                className="samvid-btn samvid-btn--ghost samvid-btn--icon"
                style={{ width: '36px', minWidth: '36px', minHeight: '36px' }}
              >
                <XIcon size={16} />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={isProcessing ? -1 : 0}
          aria-label="Upload legal document (PDF, JPG, or PNG up to 50 MB)"
          onDragOver={(e) => {
            e.preventDefault();
            if (!isProcessing) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isProcessing && fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (!isProcessing && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          style={{
            border: `1.5px dashed ${isDragging ? 'var(--accent-amber)' : 'var(--border-strong)'}`,
            borderRadius: '16px',
            padding: '36px 20px',
            textAlign: 'center',
            cursor: isProcessing ? 'default' : 'pointer',
            backgroundColor: isDragging ? 'var(--accent-amber-soft)' : 'var(--bg-canvas)',
            transition: 'all var(--transition-fast)',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              color: 'var(--text-primary)',
              display: 'inline-flex',
              marginBottom: '10px',
            }}
          >
            <UploadIcon size={24} />
          </div>

          <div
            style={{
              fontWeight: 700,
              fontSize: '15.5px',
              color: 'var(--text-primary)',
              marginBottom: '4px',
            }}
          >
            Drop a legal file here, or click to select
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            PDF, JPG, or PNG · Up to 50 MB
          </div>
        </div>
      )}

      {(fileError || error) && (
        <div style={{ marginBottom: '16px' }}>
          <StateView
            variant="error"
            title="Could not use this file"
            description={fileError || error || undefined}
          />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {selectedFile && !isProcessing && (
          <Select
            label="Document Type"
            hint="(optional)"
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
          >
            <option value="">Auto-detect document type…</option>
            {DOCUMENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </Select>
        )}

        {isProcessing && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: 600 }}>
                {statusMessage}
              </span>
              {uploadProgress > 0 && (
                <span
                  className="tabular-nums"
                  style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 700 }}
                >
                  {uploadProgress}%
                </span>
              )}
            </div>
            <div
              style={{
                width: '100%',
                height: '6px',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-pill)',
                overflow: 'hidden',
              }}
            >
              <div
                className={uploadProgress === 0 ? 'samvid-pulse' : undefined}
                style={{
                  width: uploadProgress > 0 ? `${uploadProgress}%` : '62%',
                  height: '100%',
                  backgroundColor: 'var(--accent-amber)',
                  borderRadius: 'var(--radius-pill)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        )}

        <div className={selectedFile ? 'mobile-sticky-action' : undefined}>
          <Button
            variant="primary"
            fullWidth
            loading={isProcessing}
            disabled={!selectedFile || isProcessing || !!fileError}
            onClick={handleSubmit}
            style={{
              minHeight: '46px',
              fontSize: '14.5px',
            }}
          >
            {isProcessing ? 'Analyzing Document…' : 'Analyze Document'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UploadArea;
