// ================================================================
// CourtHub — ImageUpload Component
// File drag-and-drop, upload to backend, preview, and manual URL fallback
// ================================================================

'use client';

import { useState, useRef } from 'react';
import { uploadsApi } from '@/lib/api';
import { useToast } from './Toast';
import styles from './ui.module.css';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
}

export function ImageUpload({
  value,
  onChange,
  label = 'Photo',
  hint = 'Upload a high-quality photo (JPG, PNG, WEBP, max 5MB)',
}: ImageUploadProps) {
  const { error: toastError, success: toastSuccess } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [manualMode, setManualMode] = useState(false);

  const handleFile = async (file: File) => {
    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toastError('Image size exceeds 5MB limit');
      return;
    }

    // Validate type
    if (!file.type.startsWith('image/')) {
      toastError('Please select a valid image file (JPEG, PNG, WEBP)');
      return;
    }

    setUploading(true);
    try {
      const { data } = await uploadsApi.upload(file);
      onChange(data.url);
      toastSuccess('Image uploaded successfully! 📸');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to upload image';
      toastError(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className={styles.imageUploadWrap}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <label style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text-primary)' }}>
          {label}
        </label>
        <button
          type="button"
          className={styles.manualUrlToggle}
          onClick={() => setManualMode(!manualMode)}
        >
          {manualMode ? '📁 Upload File' : '🔗 Enter URL Manually'}
        </button>
      </div>

      {manualMode ? (
        <div>
          <input
            type="url"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://images.unsplash.com/photo-..."
            style={{
              width: '100%',
              padding: 'var(--space-3)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-bg-base)',
              color: 'var(--color-text-primary)',
              fontSize: 'var(--text-sm)',
            }}
          />
          <span className={styles.imageUploadSub} style={{ marginTop: 'var(--space-1)', display: 'block' }}>
            Paste any direct image URL.
          </span>
        </div>
      ) : value ? (
        /* Preview Card */
        <div className={styles.imagePreviewCard}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Uploaded preview" className={styles.imagePreviewImg} />
          <div className={styles.imagePreviewActions}>
            <button
              type="button"
              className={styles.imageRemoveBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              Change
            </button>
            <button
              type="button"
              className={styles.imageRemoveBtn}
              onClick={() => onChange('')}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        /* Dropzone */
        <div
          className={`${styles.imageUploadDropzone} ${dragOver ? styles.imageUploadDropzone_drag : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <span className={styles.imageUploadIcon}>{uploading ? '⏳' : '📷'}</span>
          <span className={styles.imageUploadText}>
            {uploading ? 'Uploading image...' : 'Click to upload or drag & drop'}
          </span>
          <span className={styles.imageUploadSub}>{hint}</span>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        style={{ display: 'none' }}
        onChange={onFileInputChange}
      />
    </div>
  );
}
