import type { AdFormData } from '../lib/types';
import './PublishModal.css';

interface PublishModalProps {
  isOpen: boolean;
  formData: AdFormData;
  adsetName: string;
  campaignName: string;
  onConfirmPublish: () => void;
  onConfirmDraft: () => void;
  onCancel: () => void;
  isPublishing: boolean;
}

const FORMAT_LABELS: Record<AdFormData['format'], string> = {
  IMAGE: 'Immagine',
  VIDEO: 'Video',
  CAROUSEL: 'Carosello',
  COLLECTION: 'Collection',
};

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max) + '…';
}

function buildFinalUrl(data: AdFormData): string {
  const base = data.destinationUrl.trim();
  if (!base) return '—';
  const params: string[] = [];
  if (data.utmSource) params.push(`utm_source=${encodeURIComponent(data.utmSource)}`);
  if (data.utmMedium) params.push(`utm_medium=${encodeURIComponent(data.utmMedium)}`);
  if (data.utmCampaign) params.push(`utm_campaign=${encodeURIComponent(data.utmCampaign)}`);
  if (data.utmContent) params.push(`utm_content=${encodeURIComponent(data.utmContent)}`);
  if (data.utmTerm) params.push(`utm_term=${encodeURIComponent(data.utmTerm)}`);
  if (params.length === 0) return base;
  const separator = base.includes('?') ? '&' : '?';
  return base + separator + params.join('&');
}

function countEnhancements(data: AdFormData): number {
  return Object.values(data.enhancements).filter(Boolean).length;
}

export default function PublishModal({
  isOpen,
  formData,
  adsetName,
  campaignName,
  onConfirmPublish,
  onConfirmDraft,
  onCancel,
  isPublishing,
}: PublishModalProps) {
  if (!isOpen) return null;

  const finalUrl = buildFinalUrl(formData);
  const activeEnhancements = countEnhancements(formData);
  const primaryTextPreview = formData.primaryTexts[0]
    ? truncate(formData.primaryTexts[0], 80)
    : '—';

  function handleOverlayClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  }

  return (
    <div className="publish-modal-overlay" onClick={handleOverlayClick}>
      <div className="publish-modal-card" role="dialog" aria-modal="true" aria-labelledby="publish-modal-title">
        {/* Header */}
        <div className="publish-modal-header">
          <h2 className="publish-modal-title" id="publish-modal-title">
            <span className="publish-modal-title-icon" aria-hidden="true">✓</span>
            Riepilogo ad
          </h2>
          <button
            type="button"
            className="publish-modal-close"
            onClick={onCancel}
            aria-label="Chiudi modale"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="publish-modal-body">
          <div className="publish-summary-table">
            <div className="publish-summary-row">
              <span className="publish-summary-label">Nome</span>
              <span className="publish-summary-value">{formData.name || '—'}</span>
            </div>
            <div className="publish-summary-row">
              <span className="publish-summary-label">Formato</span>
              <span className="publish-summary-value">{FORMAT_LABELS[formData.format]}</span>
            </div>
            <div className="publish-summary-row">
              <span className="publish-summary-label">Adset</span>
              <span className="publish-summary-value">{adsetName || '—'}</span>
            </div>
            <div className="publish-summary-row">
              <span className="publish-summary-label">Campagna</span>
              <span className="publish-summary-value">{campaignName || '—'}</span>
            </div>
            <div className="publish-summary-row">
              <span className="publish-summary-label">CTA</span>
              <span className="publish-summary-value">{formData.cta || '—'}</span>
            </div>
            <div className="publish-summary-row">
              <span className="publish-summary-label">URL</span>
              <span className="publish-summary-value publish-summary-value--mono">
                {truncate(finalUrl, 60)}
              </span>
            </div>
            <div className="publish-summary-row">
              <span className="publish-summary-label">Testo principale</span>
              <span className="publish-summary-value">{primaryTextPreview}</span>
            </div>
          </div>

          <hr className="publish-summary-divider" />

          <div className="publish-enhancements-row">
            <span className="publish-enhancements-label">Ottimizzazioni</span>
            <span className="publish-enhancements-value">
              {activeEnhancements === 0 ? (
                <span className="publish-enhancements-off">Tutti disattivati</span>
              ) : (
                <>
                  <span className="publish-enhancements-warning-icon" aria-hidden="true">⚠</span>
                  {activeEnhancements} enhancement{activeEnhancements !== 1 ? 's' : ''} attiv{activeEnhancements !== 1 ? 'i' : 'o'}
                </>
              )}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="publish-modal-footer">
          <button
            type="button"
            className="publish-btn-cancel"
            onClick={onCancel}
            disabled={isPublishing}
          >
            Annulla
          </button>
          <button
            type="button"
            className="publish-btn-draft"
            onClick={onConfirmDraft}
            disabled={isPublishing}
          >
            Salva bozza
          </button>
          <button
            type="button"
            className="publish-btn-publish"
            onClick={onConfirmPublish}
            disabled={isPublishing}
          >
            {isPublishing && <span className="publish-btn-spinner" aria-hidden="true" />}
            Pubblica ora →
          </button>
        </div>
      </div>
    </div>
  );
}
