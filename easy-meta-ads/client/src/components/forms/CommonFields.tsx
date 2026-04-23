import { useState } from 'react';
import type { AdFormData } from '../../lib/types';
import UtmBuilder from './UtmBuilder';
import './CommonFields.css';

export const CTA_OPTIONS = [
  { value: 'LEARN_MORE', label: 'Scopri di più' },
  { value: 'SHOP_NOW', label: 'Acquista ora' },
  { value: 'SIGN_UP', label: 'Registrati' },
  { value: 'BOOK_NOW', label: 'Prenota ora' },
  { value: 'CONTACT_US', label: 'Contattaci' },
  { value: 'DOWNLOAD', label: 'Scarica' },
  { value: 'GET_OFFER', label: 'Ottieni offerta' },
  { value: 'GET_QUOTE', label: 'Richiedi preventivo' },
  { value: 'INSTALL_MOBILE_APP', label: 'Installa app' },
  { value: 'LISTEN_MUSIC', label: 'Ascolta musica' },
  { value: 'OPEN_LINK', label: 'Apri link' },
  { value: 'ORDER_NOW', label: 'Ordina ora' },
  { value: 'PLAY_GAME', label: 'Gioca' },
  { value: 'REQUEST_TIME', label: 'Prenota appuntamento' },
  { value: 'SEE_MENU', label: 'Vedi menu' },
  { value: 'SEND_MESSAGE', label: 'Invia messaggio' },
  { value: 'SUBSCRIBE', label: 'Iscriviti' },
  { value: 'WATCH_MORE', label: 'Guarda altro' },
  { value: 'GET_DIRECTIONS', label: 'Come arrivare' },
  { value: 'CALL_NOW', label: 'Chiama ora' },
  { value: 'APPLY_NOW', label: 'Candidati ora' },
  { value: 'GET_SHOWTIMES', label: 'Orari spettacoli' },
];

interface CommonFieldsProps {
  values: Pick<AdFormData, 'name' | 'primaryTexts' | 'headline' | 'description' | 'cta' | 'destinationUrl' | 'utmSource' | 'utmMedium' | 'utmCampaign' | 'utmContent' | 'utmTerm'>;
  onChange: (field: keyof AdFormData, value: unknown) => void;
  errors?: Partial<Record<keyof AdFormData, string>>;
}

const MAX_VARIANTS = 5;

export default function CommonFields({ values, onChange, errors }: CommonFieldsProps) {
  const [utmOpen, setUtmOpen] = useState(false);

  const primaryTexts = values.primaryTexts.length > 0 ? values.primaryTexts : [''];

  const handleTextChange = (index: number, value: string) => {
    const updated = [...primaryTexts];
    updated[index] = value;
    onChange('primaryTexts', updated);
  };

  const handleAddVariant = () => {
    if (primaryTexts.length >= MAX_VARIANTS) return;
    onChange('primaryTexts', [...primaryTexts, '']);
  };

  const handleRemoveVariant = (index: number) => {
    if (index === 0) return;
    const updated = primaryTexts.filter((_, i) => i !== index);
    onChange('primaryTexts', updated);
  };

  return (
    <div>
      {/* Nome ad */}
      <div className="field-group">
        <label className="field-label">
          Nome ad<span className="field-required">*</span>
        </label>
        <input
          type="text"
          className="field-input"
          value={values.name}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="Es. Promo estate 2025 — immagine"
        />
        {errors?.name && <span className="field-error">{errors.name}</span>}
      </div>

      {/* Testo principale */}
      <div className="field-group">
        <label className="field-label">
          Testo principale<span className="field-required">*</span>
        </label>
        <div className="variant-wrapper">
          {primaryTexts.map((text, index) => (
            <div key={index} className="variant-item">
              {primaryTexts.length > 1 && (
                <span className="variant-label">
                  Variante {index + 1} di {primaryTexts.length}
                </span>
              )}
              <div className="variant-textarea-row">
                <textarea
                  className="field-input"
                  rows={4}
                  value={text}
                  onChange={(e) => handleTextChange(index, e.target.value)}
                  placeholder={index === 0 ? 'Scrivi il testo principale dell\'annuncio…' : `Variante ${index + 1}…`}
                />
                {index > 0 && (
                  <button
                    type="button"
                    className="btn-remove-variant"
                    onClick={() => handleRemoveVariant(index)}
                    title="Rimuovi variante"
                    aria-label={`Rimuovi variante ${index + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {primaryTexts.length < MAX_VARIANTS && (
          <button
            type="button"
            className="btn-add-variant"
            onClick={handleAddVariant}
          >
            + Aggiungi variante
          </button>
        )}
        {errors?.primaryTexts && (
          <span className="field-error">{errors.primaryTexts}</span>
        )}
      </div>

      {/* Headline */}
      <div className="field-group">
        <label className="field-label">
          Headline<span className="field-required">*</span>
        </label>
        <input
          type="text"
          className="field-input"
          value={values.headline}
          onChange={(e) => onChange('headline', e.target.value)}
          placeholder="Es. Risparmia fino al 50% questa estate"
        />
        {errors?.headline && (
          <span className="field-error">{errors.headline}</span>
        )}
      </div>

      {/* Descrizione */}
      <div className="field-group">
        <label className="field-label">Descrizione</label>
        <input
          type="text"
          className="field-input"
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Es. Offerta valida fino al 31 agosto"
        />
        {errors?.description && (
          <span className="field-error">{errors.description}</span>
        )}
      </div>

      {/* CTA */}
      <div className="field-group">
        <label className="field-label">
          Invito all'azione (CTA)<span className="field-required">*</span>
        </label>
        <select
          className="field-input field-input--select"
          value={values.cta}
          onChange={(e) => onChange('cta', e.target.value)}
        >
          <option value="" disabled>
            Seleziona un'azione…
          </option>
          {CTA_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {errors?.cta && <span className="field-error">{errors.cta}</span>}
      </div>

      {/* URL di destinazione */}
      <div className="field-group">
        <label className="field-label">
          URL di destinazione<span className="field-required">*</span>
        </label>
        <input
          type="url"
          className="field-input"
          value={values.destinationUrl}
          onChange={(e) => onChange('destinationUrl', e.target.value)}
          placeholder="https://example.com/landing"
        />
        {errors?.destinationUrl && (
          <span className="field-error">{errors.destinationUrl}</span>
        )}
        <button
          type="button"
          className="utm-toggle-link"
          onClick={() => setUtmOpen((prev) => !prev)}
          aria-expanded={utmOpen}
        >
          <span
            className={`utm-toggle-chevron${utmOpen ? ' utm-toggle-chevron--open' : ''}`}
          >
            ›
          </span>
          Apri costruttore UTM
        </button>
        {utmOpen && (
          <div className="utm-builder-wrapper">
            <UtmBuilder
              destinationUrl={values.destinationUrl}
              utmSource={values.utmSource}
              utmMedium={values.utmMedium}
              utmCampaign={values.utmCampaign}
              utmContent={values.utmContent}
              utmTerm={values.utmTerm}
              onChange={onChange}
            />
          </div>
        )}
      </div>
    </div>
  );
}
