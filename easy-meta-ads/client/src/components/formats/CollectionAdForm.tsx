import type { AdFormData, CarouselCard } from '../../lib/types';
import CommonFields from '../forms/CommonFields';
import MediaUpload from '../MediaUpload';
import './CollectionAdForm.css';

interface CollectionAdFormProps {
  values: AdFormData;
  onChange: (field: keyof AdFormData, value: unknown) => void;
  errors?: Partial<Record<keyof AdFormData, string>>;
}

const PRODUCT_SLOT_COUNT = 4;

/**
 * Product images are stored in `values.cards` as CarouselCard objects
 * with only imageHash, mediaPreview and mediaType populated (title/link unused).
 * Slot index maps directly to cards[index].
 * The publish route should merge these into the collection creative payload.
 */
function initProductSlots(existing?: CarouselCard[]): CarouselCard[] {
  const slots: CarouselCard[] = [];
  for (let i = 0; i < PRODUCT_SLOT_COUNT; i++) {
    slots.push(
      existing?.[i]
        ? existing[i]
        : { id: crypto.randomUUID(), title: '', link: '' }
    );
  }
  return slots;
}

export default function CollectionAdForm({ values, onChange, errors }: CollectionAdFormProps) {
  const productSlots = initProductSlots(values.cards);

  const handleProductUpload = (
    slotIndex: number,
    result: {
      imageHash?: string;
      videoId?: string;
      mediaPreview?: string;
      mediaType?: 'image' | 'video';
    }
  ) => {
    const updated = productSlots.map((slot, i) =>
      i === slotIndex ? { ...slot, ...result } : slot
    );
    onChange('cards', updated);
  };

  const handleCoverUpload = (result: {
    imageHash?: string;
    videoId?: string;
    mediaPreview?: string;
    mediaType?: 'image' | 'video';
  }) => {
    if (result.imageHash !== undefined) onChange('imageHash', result.imageHash);
    if (result.videoId !== undefined) onChange('videoId', result.videoId);
    if (result.mediaPreview !== undefined) onChange('mediaPreview', result.mediaPreview);
  };

  return (
    <div>
      {/* ── Section 1: Cover media ── */}
      <p className="collection-section-label">Media di copertina</p>

      <MediaUpload
        accept="both"
        onUpload={handleCoverUpload}
        preview={values.mediaPreview}
        mediaType={values.videoId ? 'video' : values.imageHash ? 'image' : undefined}
      />

      <hr className="collection-section-divider" />

      {/* ── Section 2: Product images (2x2 grid) ── */}
      <p className="collection-section-label">Immagini prodotto (opzionali)</p>

      <div className="collection-product-grid">
        {productSlots.map((slot, index) => (
          <div key={slot.id} className="collection-product-slot">
            <span className="collection-product-slot-label">Prodotto {index + 1}</span>
            <MediaUpload
              accept="image"
              onUpload={(result) => handleProductUpload(index, result)}
              preview={slot.mediaPreview}
              mediaType={slot.mediaType}
            />
          </div>
        ))}
      </div>

      <p className="collection-product-note">
        Le immagini prodotto sono opzionali. Meta richiede almeno la copertina.
      </p>

      <hr className="collection-section-divider" />

      {/* ── Section 3: Instant Experience URL (optional) ── */}
      {/*
        collectionInstantExperienceUrl is not part of AdFormData yet.
        This field is included here for the UI; the publish route should
        read it from the request body and pass it as instant_experiences_id
        or page_welcome_message in the creative spec.
      */}
      <div className="collection-field-group">
        <label className="collection-field-label" htmlFor="collection-ix-url">
          URL Instant Experience (opzionale)
        </label>
        <input
          id="collection-ix-url"
          type="url"
          className="collection-field-input"
          placeholder="https://fb.com/instant_experience/…"
          autoComplete="off"
          // value and onChange intentionally omitted — field not yet in AdFormData.
          // Wire up once collectionInstantExperienceUrl is added to AdFormData.
        />
        <p className="collection-field-hint">
          Se specifichi un'Instant Experience, questa sarà usata come destinazione della Collection.
        </p>
      </div>

      <hr className="collection-section-divider" />

      {/* ── Section 4: Common fields and UTM ── */}
      <p className="collection-section-label">Testo e CTA</p>

      <CommonFields
        values={values}
        onChange={onChange}
        errors={errors}
      />
    </div>
  );
}
