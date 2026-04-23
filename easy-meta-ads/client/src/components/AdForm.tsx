import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { AdFormData, AdFormat, DEFAULT_ENHANCEMENT_PREFERENCES } from '../lib/types';
import { api } from '../lib/api';
import ImageAdForm from './formats/ImageAdForm';
import VideoAdForm from './formats/VideoAdForm';
import CarouselAdForm from './formats/CarouselAdForm';
import CollectionAdForm from './formats/CollectionAdForm';
import AdvantagePlusPanel from './AdvantagePlusPanel';
import PublishModal from './PublishModal';
import './AdForm.css';

interface AdFormProps {
  adsetId: string;
  adsetName: string;
  campaignName: string;
  onSuccess: (adId: string) => void;
}

const FORMAT_TABS: { value: AdFormat; label: string; icon: string }[] = [
  { value: 'IMAGE', label: 'Immagine', icon: '📷' },
  { value: 'VIDEO', label: 'Video', icon: '🎬' },
  { value: 'CAROUSEL', label: 'Carosello', icon: '🎠' },
  { value: 'COLLECTION', label: 'Collection', icon: '📦' },
];

function buildInitialFormData(adsetId: string): AdFormData {
  return {
    name: '',
    format: 'IMAGE',
    adsetId,
    primaryTexts: [''],
    headline: '',
    description: '',
    cta: 'LEARN_MORE',
    destinationUrl: '',
    utmSource: '',
    utmMedium: 'paid_social',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
    enhancements: { ...DEFAULT_ENHANCEMENT_PREFERENCES },
  };
}

export default function AdForm({ adsetId, adsetName, campaignName, onSuccess }: AdFormProps) {
  const [formData, setFormData] = useState<AdFormData>(() => buildInitialFormData(adsetId));
  const [errors, setErrors] = useState<Partial<Record<keyof AdFormData, string>>>({});
  const [showModal, setShowModal] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Generic field updater
  const handleChange = (field: keyof AdFormData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear the error for this field on change
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  // Switch format: keep text fields, reset media fields
  const handleFormatChange = (format: AdFormat) => {
    setFormData(prev => ({
      ...prev,
      format,
      imageHash: undefined,
      videoId: undefined,
      mediaPreview: undefined,
      cards: undefined,
    }));
    setErrors({});
  };

  // Validation
  const validate = (): boolean => {
    const next: Partial<Record<keyof AdFormData, string>> = {};
    if (!formData.name.trim()) next.name = 'Il nome dell\'annuncio è obbligatorio.';
    if (!formData.destinationUrl.trim()) next.destinationUrl = 'L\'URL di destinazione è obbligatorio.';
    if (!formData.headline.trim()) next.headline = 'Il titolo è obbligatorio.';
    if (!formData.primaryTexts[0]?.trim()) next.primaryTexts = 'Il testo principale è obbligatorio.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Export JSON as downloadable file
  const handleExportJson = () => {
    const json = JSON.stringify(formData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.name.trim() || 'ad'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Publish + Save draft via API
  async function handlePublish(status: 'ACTIVE' | 'PAUSED') {
    setIsPublishing(true);
    try {
      const res = await fetch('/api/ads/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          status,
          adsetId,
          adsetName,
          campaignName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Pubblicazione fallita');
      toast.success(status === 'ACTIVE' ? 'Ad pubblicata con successo!' : 'Ad salvata come bozza');
      setShowModal(false);
      onSuccess(data.adId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Errore pubblicazione');
    } finally {
      setIsPublishing(false);
    }
  }

  // Open modal after validation
  const handlePublishClick = () => {
    if (!validate()) return;
    setShowModal(true);
  };

  const isSubmitDisabled = formData.name.trim() === '';

  return (
    <div className="ad-form">
      {/* Ad name */}
      <div className="ad-form-section">
        <div className="section-header">
          <h3 className="section-title">Dettagli annuncio</h3>
          <p className="section-desc">
            Adset: <strong>{adsetName}</strong> · Campagna: <strong>{campaignName}</strong>
          </p>
        </div>
        <div className="section-body">
          <div className="ad-name-field">
            <label className="ad-name-label" htmlFor="ad-name">
              Nome annuncio <span style={{ color: '#FA3E3E' }}>*</span>
            </label>
            <input
              id="ad-name"
              type="text"
              className={`ad-name-input${errors.name ? ' error' : ''}`}
              placeholder="Es. Promo_Estate_V1"
              value={formData.name}
              onChange={e => handleChange('name', e.target.value)}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
        </div>
      </div>

      {/* Format selector */}
      <div className="format-tabs" role="tablist" aria-label="Formato annuncio">
        {FORMAT_TABS.map(tab => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={formData.format === tab.value}
            className={`format-tab${formData.format === tab.value ? ' active' : ''}`}
            onClick={() => handleFormatChange(tab.value)}
            type="button"
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Section: Creativo + Testo e CTA (combined — CommonFields is inside each format form) */}
      <div className="ad-form-section">
        <div className="section-header">
          <h3 className="section-title">Creativo e testo</h3>
          <p className="section-desc">Media, testi, titolo, descrizione e call-to-action</p>
        </div>
        <div className="section-body">
          {formData.format === 'IMAGE' && (
            <ImageAdForm values={formData} onChange={handleChange} errors={errors} />
          )}
          {formData.format === 'VIDEO' && (
            <VideoAdForm values={formData} onChange={handleChange} errors={errors} />
          )}
          {formData.format === 'CAROUSEL' && (
            <CarouselAdForm values={formData} onChange={handleChange} errors={errors} />
          )}
          {formData.format === 'COLLECTION' && (
            <CollectionAdForm values={formData} onChange={handleChange} errors={errors} />
          )}
        </div>
      </div>

      {/* Section: Ottimizzazioni */}
      <div className="ad-form-section">
        <div className="section-header">
          <h3 className="section-title">Ottimizzazioni</h3>
          <p className="section-desc">Funzionalità Advantage+ per massimizzare le performance</p>
        </div>
        <div className="section-body">
          <AdvantagePlusPanel
            values={formData.enhancements}
            onChange={(prefs) => handleChange('enhancements', prefs)}
            adFormat={formData.format}
          />
        </div>
      </div>

      {/* Sticky footer */}
      <div className="form-footer">
        <div className="form-footer-left">
          <button
            type="button"
            className="btn btn-outline"
            disabled={isSubmitDisabled}
            onClick={handleExportJson}
          >
            Esporta JSON
          </button>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={isSubmitDisabled}
          onClick={handlePublishClick}
        >
          Pubblica
        </button>
      </div>

      {/* Publish confirmation modal */}
      <PublishModal
        isOpen={showModal}
        formData={formData}
        adsetName={adsetName}
        campaignName={campaignName}
        onConfirmPublish={() => handlePublish('ACTIVE')}
        onConfirmDraft={() => handlePublish('PAUSED')}
        onCancel={() => setShowModal(false)}
        isPublishing={isPublishing}
      />
    </div>
  );
}
