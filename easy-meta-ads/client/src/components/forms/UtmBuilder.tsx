import { useState } from 'react';
import type { AdFormData } from '../../lib/types';
import './UtmBuilder.css';

interface UtmBuilderProps {
  destinationUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  onChange: (field: keyof AdFormData, value: string) => void;
}

const UTM_FIELDS: {
  key: keyof AdFormData;
  label: string;
  param: string;
  placeholder: string;
}[] = [
  { key: 'utmSource', label: 'Sorgente', param: 'utm_source', placeholder: 'facebook' },
  { key: 'utmMedium', label: 'Mezzo', param: 'utm_medium', placeholder: 'paid_social' },
  { key: 'utmCampaign', label: 'Campagna', param: 'utm_campaign', placeholder: 'promo_estate_2025' },
  { key: 'utmContent', label: 'Contenuto', param: 'utm_content', placeholder: 'immagine_a' },
  { key: 'utmTerm', label: 'Termine', param: 'utm_term', placeholder: 'scarpe_uomo' },
];

function buildFinalUrl(
  destinationUrl: string,
  source: string,
  medium: string,
  campaign: string,
  content: string,
  term: string
): string {
  if (!destinationUrl) return '';

  const params: Record<string, string> = {};
  if (source) params.utm_source = source;
  if (medium) params.utm_medium = medium;
  if (campaign) params.utm_campaign = campaign;
  if (content) params.utm_content = content;
  if (term) params.utm_term = term;

  if (Object.keys(params).length === 0) return destinationUrl;

  try {
    const url = new URL(destinationUrl);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    return url.toString();
  } catch {
    // Fallback for invalid URLs — manual string concat
    const qs = new URLSearchParams(params).toString();
    const separator = destinationUrl.includes('?') ? '&' : '?';
    return `${destinationUrl}${separator}${qs}`;
  }
}

export default function UtmBuilder({
  destinationUrl,
  utmSource,
  utmMedium,
  utmCampaign,
  utmContent,
  utmTerm,
  onChange,
}: UtmBuilderProps) {
  const [copied, setCopied] = useState(false);

  const values: Record<keyof AdFormData, string> = {
    utmSource,
    utmMedium,
    utmCampaign,
    utmContent,
    utmTerm,
  } as Record<keyof AdFormData, string>;

  const finalUrl = buildFinalUrl(
    destinationUrl,
    utmSource,
    utmMedium,
    utmCampaign,
    utmContent,
    utmTerm
  );

  const handleCopy = async () => {
    if (!finalUrl) return;
    try {
      await navigator.clipboard.writeText(finalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  };

  return (
    <div className="utm-builder">
      {/* Header */}
      <div className="utm-builder__header">
        <span className="utm-builder__title">Parametri UTM</span>
        <div className="utm-tooltip">
          <span className="utm-tooltip__icon" aria-label="Informazioni">i</span>
          <div className="utm-tooltip__bubble" role="tooltip">
            I parametri UTM vengono aggiunti all'URL di destinazione per tracciare
            la sorgente del traffico in Google Analytics e altri strumenti di analisi.
          </div>
        </div>
      </div>

      {/* Fields */}
      <div className="utm-builder__grid">
        {UTM_FIELDS.map(({ key, label, param, placeholder }) => (
          <div key={key} className="utm-field">
            <label className="utm-field__label" htmlFor={`utm-${key}`}>
              {label}
              <span className="utm-field__param">({param})</span>
            </label>
            <input
              id={`utm-${key}`}
              type="text"
              className="utm-field__input"
              value={values[key] ?? ''}
              onChange={(e) => onChange(key, e.target.value)}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        ))}
      </div>

      {/* Preview */}
      <div className="utm-preview">
        <span className="utm-preview__label">URL finale</span>
        <div className="utm-preview__box">
          {finalUrl ? (
            <code className="utm-preview__code">{finalUrl}</code>
          ) : (
            <span className="utm-preview__empty">
              Inserisci un URL di destinazione per vedere l'anteprima
            </span>
          )}
          <button
            type="button"
            className={`utm-preview__copy${copied ? ' utm-preview__copy--copied' : ''}`}
            onClick={handleCopy}
            disabled={!finalUrl}
            title="Copia URL"
          >
            {copied ? 'Copiato!' : 'Copia'}
          </button>
        </div>
      </div>
    </div>
  );
}
