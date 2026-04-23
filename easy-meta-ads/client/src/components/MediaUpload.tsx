import { useRef, useState, useCallback } from 'react';
import { uploadMedia } from '../lib/api';
import './MediaUpload.css';

interface MediaUploadProps {
  accept: 'image' | 'video' | 'both';
  adsetId: string;
  onUploadComplete: (result: {
    hash?: string;
    videoId?: string;
    previewUrl: string;
    type: 'image' | 'video';
  }) => void;
  onRemove: () => void;
  currentPreview?: string;
  currentType?: 'image' | 'video';
  disabled?: boolean;
}

const MAX_IMAGE_BYTES = 30 * 1024 * 1024;       // 30 MB
const MAX_VIDEO_BYTES = 4 * 1024 * 1024 * 1024; // 4 GB

function acceptAttr(accept: MediaUploadProps['accept']): string {
  if (accept === 'image') return 'image/*';
  if (accept === 'video') return 'video/*';
  return 'image/*,video/*';
}

function formatLabel(accept: MediaUploadProps['accept']): string {
  if (accept === 'image') return 'Carica immagine';
  if (accept === 'video') return 'Carica video';
  return 'Carica immagine o video';
}

function formatHint(accept: MediaUploadProps['accept']): string {
  if (accept === 'image') return 'Formati: JPG, PNG, WebP (max 30 MB)';
  if (accept === 'video') return 'Formati: MP4, MOV, AVI (max 4 GB)';
  return 'Immagini: JPG, PNG, WebP (max 30 MB) · Video: MP4, MOV (max 4 GB)';
}

export default function MediaUpload({
  accept,
  adsetId,
  onUploadComplete,
  onRemove,
  currentPreview,
  currentType,
  disabled = false,
}: MediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadingFileName, setUploadingFileName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      // Validate type
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');

      if (accept === 'image' && !isImage) {
        setError('Seleziona un file immagine (JPG, PNG, WebP).');
        return;
      }
      if (accept === 'video' && !isVideo) {
        setError('Seleziona un file video (MP4, MOV, AVI).');
        return;
      }
      if (accept === 'both' && !isImage && !isVideo) {
        setError('Formato non supportato. Usa immagini o video.');
        return;
      }

      // Validate size
      if (isImage && file.size > MAX_IMAGE_BYTES) {
        setError('Immagine troppo grande. Dimensione massima: 30 MB.');
        return;
      }
      if (isVideo && file.size > MAX_VIDEO_BYTES) {
        setError('Video troppo grande. Dimensione massima: 4 GB.');
        return;
      }

      setIsUploading(true);
      setUploadingFileName(file.name);
      setUploadProgress(0);
      setError(null);

      // Simulate progress (fetch doesn't expose upload progress)
      const progressInterval = setInterval(() => {
        setUploadProgress((p) => Math.min(p + 10, 85));
      }, 200);

      try {
        const previewUrl = URL.createObjectURL(file);
        const result = await uploadMedia(file, adsetId);
        clearInterval(progressInterval);
        setUploadProgress(100);

        setTimeout(() => {
          setIsUploading(false);
          setUploadProgress(0);
          setUploadingFileName('');
          onUploadComplete({
            hash: result.hash,
            videoId: result.videoId,
            previewUrl,
            type: isVideo ? 'video' : 'image',
          });
        }, 300);
      } catch (err) {
        clearInterval(progressInterval);
        setIsUploading(false);
        setUploadProgress(0);
        setUploadingFileName('');
        setError(err instanceof Error ? err.message : 'Upload fallito');
      }
    },
    [accept, adsetId, onUploadComplete]
  );

  // --- Drag handlers ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleClick = () => {
    if (!disabled && !isUploading) {
      inputRef.current?.click();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset input so the same file can be re-selected after removal
    e.target.value = '';
  };

  // --- Render: preview state ---
  if (currentPreview && !isUploading) {
    return (
      <div className="preview-container">
        <div className="preview-wrap">
          {currentType === 'video' ? (
            <video
              src={currentPreview}
              className="preview-video"
              controls
            />
          ) : (
            <img
              src={currentPreview}
              alt="Anteprima media"
              className="preview-img"
            />
          )}
          <button
            type="button"
            className="preview-remove"
            onClick={onRemove}
            aria-label="Rimuovi media"
            title="Rimuovi"
          >
            ×
          </button>
        </div>
        <button
          type="button"
          className="preview-replace"
          onClick={handleClick}
          disabled={disabled}
        >
          Sostituisci
        </button>
        {/* Hidden input for replace flow */}
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr(accept)}
          style={{ display: 'none' }}
          onChange={handleInputChange}
        />
        {error && <p className="upload-error">{error}</p>}
      </div>
    );
  }

  // --- Render: uploading state ---
  if (isUploading) {
    return (
      <div className="upload-zone disabled">
        <div className="upload-progress-wrap">
          {uploadingFileName && (
            <p className="upload-filename">{uploadingFileName}</p>
          )}
          <p className="upload-status-text">Caricamento...</p>
          <div className="progress-bar-wrap">
            <div
              className="progress-bar"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <span className="upload-percent">{uploadProgress}%</span>
        </div>
      </div>
    );
  }

  // --- Render: empty / drop zone state ---
  return (
    <div
      className={`upload-zone${isDragging ? ' dragging' : ''}${disabled ? ' disabled' : ''}`}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={formatLabel(accept)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleClick();
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr(accept)}
        style={{ display: 'none' }}
        onChange={handleInputChange}
      />
      <div className="upload-icon">⬆</div>
      <p className="upload-text">{formatLabel(accept)}</p>
      <p className="upload-subtext">o trascina qui il file</p>
      <p className="upload-subtext" style={{ marginTop: 8 }}>
        {formatHint(accept)}
      </p>
      {error && <p className="upload-error">{error}</p>}
    </div>
  );
}
