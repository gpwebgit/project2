import type { AdFormData, CarouselCard } from '../../lib/types';
import CommonFields from '../forms/CommonFields';
import MediaUpload from '../MediaUpload';
import './CarouselAdForm.css';

interface CarouselAdFormProps {
  values: AdFormData;
  onChange: (field: keyof AdFormData, value: unknown) => void;
  errors?: Partial<Record<keyof AdFormData, string>>;
}

const MIN_CARDS = 2;
const MAX_CARDS = 10;

const emptyCard = (): CarouselCard => ({
  id: crypto.randomUUID(),
  title: '',
  link: '',
  description: '',
});

function initCards(existing?: CarouselCard[]): CarouselCard[] {
  if (existing && existing.length >= MIN_CARDS) return existing;
  const base = existing ? [...existing] : [];
  while (base.length < MIN_CARDS) base.push(emptyCard());
  return base;
}

export default function CarouselAdForm({ values, onChange, errors }: CarouselAdFormProps) {
  const cards = initCards(values.cards);

  const updateCards = (updated: CarouselCard[]) => {
    onChange('cards', updated);
  };

  const handleCardFieldChange = (
    index: number,
    field: keyof Pick<CarouselCard, 'title' | 'link' | 'description'>,
    value: string
  ) => {
    const updated = cards.map((card, i) =>
      i === index ? { ...card, [field]: value } : card
    );
    updateCards(updated);
  };

  const handleCardMediaUpload = (
    index: number,
    result: {
      imageHash?: string;
      videoId?: string;
      mediaPreview?: string;
      mediaType?: 'image' | 'video';
    }
  ) => {
    const updated = cards.map((card, i) =>
      i === index ? { ...card, ...result } : card
    );
    updateCards(updated);
  };

  const handleAddCard = () => {
    if (cards.length >= MAX_CARDS) return;
    updateCards([...cards, emptyCard()]);
  };

  const handleRemoveCard = (index: number) => {
    if (cards.length <= MIN_CARDS) return;
    updateCards(cards.filter((_, i) => i !== index));
  };

  return (
    <div>
      {/* ── Section 1: Dynamic cards ── */}
      <p className="carousel-section-label">Card del carosello</p>
      <p className="carousel-cards-count">
        {cards.length} / {MAX_CARDS} card &nbsp;·&nbsp; minimo {MIN_CARDS}
      </p>

      {cards.map((card, index) => (
        <div key={card.id} className="carousel-card">
          <div className="carousel-card-header">
            <span className="carousel-card-title">Card {index + 1}</span>
            <button
              type="button"
              className="btn-remove-card"
              onClick={() => handleRemoveCard(index)}
              disabled={cards.length <= MIN_CARDS}
              title="Rimuovi card"
              aria-label={`Rimuovi card ${index + 1}`}
            >
              ×
            </button>
          </div>

          {/* Media */}
          <MediaUpload
            accept="both"
            onUpload={(result) => handleCardMediaUpload(index, result)}
            preview={card.mediaPreview}
            mediaType={card.mediaType}
          />

          {/* Titolo card */}
          <div className="carousel-card-field">
            <label htmlFor={`card-title-${card.id}`}>Titolo card</label>
            <input
              id={`card-title-${card.id}`}
              type="text"
              value={card.title}
              onChange={(e) => handleCardFieldChange(index, 'title', e.target.value)}
              placeholder="Es. Prodotto in evidenza"
              autoComplete="off"
            />
          </div>

          {/* URL destinazione card */}
          <div className="carousel-card-field">
            <label htmlFor={`card-link-${card.id}`}>URL destinazione card</label>
            <input
              id={`card-link-${card.id}`}
              type="url"
              value={card.link}
              onChange={(e) => handleCardFieldChange(index, 'link', e.target.value)}
              placeholder="https://example.com/prodotto"
              autoComplete="off"
            />
          </div>

          {/* Descrizione (opzionale) */}
          <div className="carousel-card-field">
            <label htmlFor={`card-desc-${card.id}`}>Descrizione (opzionale)</label>
            <input
              id={`card-desc-${card.id}`}
              type="text"
              value={card.description ?? ''}
              onChange={(e) => handleCardFieldChange(index, 'description', e.target.value)}
              placeholder="Es. Breve descrizione del prodotto"
              autoComplete="off"
            />
          </div>
        </div>
      ))}

      {cards.length < MAX_CARDS && (
        <button
          type="button"
          className="btn-add-card"
          onClick={handleAddCard}
        >
          + Aggiungi card
        </button>
      )}

      <p className="carousel-url-note">
        L'URL per card sovrascrive l'URL globale se specificato.
      </p>

      <hr className="carousel-section-divider" />

      {/* ── Section 2: Common text and CTA ── */}
      <p className="carousel-section-label">Testo comune e CTA</p>

      <CommonFields
        values={values}
        onChange={onChange}
        errors={errors}
      />
    </div>
  );
}
