import React, { useState } from 'react';
import { EnhancementPreferences, DEFAULT_ENHANCEMENT_PREFERENCES } from '../lib/types';
import './AdvantagePlusPanel.css';

interface AdvantagePlusPanelProps {
  values: EnhancementPreferences;
  onChange: (prefs: EnhancementPreferences) => void;
  adFormat: 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'COLLECTION';
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, description, checked, onToggle }: ToggleRowProps) {
  return (
    <div className="app-toggle-row">
      <div className="app-toggle-info">
        <span className="app-toggle-label">{label}</span>
        <span className="app-toggle-desc">{description}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`app-toggle-switch ${checked ? 'on' : 'off'}`}
        onClick={onToggle}
        aria-label={label}
      />
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <div className="app-toggle-section-header">{title}</div>;
}

export default function AdvantagePlusPanel({ values, onChange, adFormat }: AdvantagePlusPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  function toggle(key: keyof EnhancementPreferences) {
    onChange({ ...values, [key]: !values[key] });
  }

  function resetToDefault() {
    onChange({ ...DEFAULT_ENHANCEMENT_PREFERENCES });
  }

  const allOff = Object.values(values).every((v) => v === false);

  return (
    <div className="app-advantage-panel">
      {/* Header */}
      <button
        type="button"
        className="app-advantage-header"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
      >
        <span className="app-advantage-header-label">Personalizza enhancements Advantage+</span>
        <svg
          className={`app-advantage-chevron ${isExpanded ? 'expanded' : ''}`}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="#65676B"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="app-advantage-body">
          {/* Warning banner */}
          {allOff && (
            <div className="app-advantage-warning">
              <svg
                className="app-advantage-warning-icon"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M8 1.5L14.5 13H1.5L8 1.5Z"
                  stroke="#F5A623"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
                <path d="M8 6V9" stroke="#F5A623" strokeWidth="1.25" strokeLinecap="round" />
                <circle cx="8" cy="11" r="0.75" fill="#F5A623" />
              </svg>
              <span>
                Tutti gli enhancements sono disattivati. Meta li attiverebbe automaticamente — qui
                li tieni sotto controllo.
              </span>
            </div>
          )}

          {/* Section: Creatività */}
          <SectionHeader title="Creatività" />

          <ToggleRow
            label="Miglioramento immagine"
            description="Meta migliora automaticamente la qualità dell'immagine"
            checked={values.imageEnhancement}
            onToggle={() => toggle('imageEnhancement')}
          />
          <ToggleRow
            label="Espansione immagine"
            description="L'immagine viene espansa per adattarsi a diversi formati"
            checked={values.imageExpansion}
            onToggle={() => toggle('imageExpansion')}
          />
          <ToggleRow
            label="Trasformazione immagine in video"
            description="Meta crea un video dall'immagine statica"
            checked={values.imageToVideo}
            onToggle={() => toggle('imageToVideo')}
          />
          <ToggleRow
            label="Overlay di testo AI"
            description="Meta aggiunge testo generato da AI sopra l'immagine"
            checked={values.textOverlay}
            onToggle={() => toggle('textOverlay')}
          />
          {adFormat === 'VIDEO' && (
            <ToggleRow
              label="Aggiungi musica"
              description="Aggiunge musica di sottofondo al video"
              checked={values.addMusic}
              onToggle={() => toggle('addMusic')}
            />
          )}

          {/* Section: Testo */}
          <SectionHeader title="Testo" />

          <ToggleRow
            label="Ottimizzazione testo principale"
            description="Meta testa varianti del testo principale"
            checked={values.primaryTextOptimization}
            onToggle={() => toggle('primaryTextOptimization')}
          />
          <ToggleRow
            label="Headline automatica"
            description="Meta genera headline alternative"
            checked={values.headlineGeneration}
            onToggle={() => toggle('headlineGeneration')}
          />
          <ToggleRow
            label="Descrizione automatica"
            description="Meta genera descrizioni alternative"
            checked={values.descriptionGeneration}
            onToggle={() => toggle('descriptionGeneration')}
          />

          {/* Section: Destinazione */}
          <SectionHeader title="Destinazione" />

          <ToggleRow
            label="Advantage+ Destination"
            description="Meta può modificare la landing page per massimizzare le conversioni"
            checked={values.advantagePlusDestination}
            onToggle={() => toggle('advantagePlusDestination')}
          />

          {/* Reset link */}
          <div className="app-advantage-footer">
            <button
              type="button"
              className="app-advantage-reset"
              onClick={resetToDefault}
            >
              Ripristina default
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
