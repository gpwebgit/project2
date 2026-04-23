import type { AdFormData } from '../../lib/types';
import MediaUpload from '../MediaUpload';
import CommonFields from '../forms/CommonFields';

interface ImageAdFormProps {
  values: AdFormData;
  onChange: (field: keyof AdFormData, value: unknown) => void;
  errors?: Partial<Record<keyof AdFormData, string>>;
}

export default function ImageAdForm({ values, onChange, errors }: ImageAdFormProps) {
  return (
    <div>
      <MediaUpload
        accept="image"
        previewUrl={values.mediaPreview}
        onUploadComplete={(result) => {
          onChange('imageHash', result.hash);
          onChange('mediaPreview', result.previewUrl);
          onChange('videoId', undefined);
        }}
        onRemove={() => {
          onChange('imageHash', undefined);
          onChange('mediaPreview', undefined);
        }}
      />

      <CommonFields
        values={values}
        onChange={onChange}
        errors={errors}
      />
    </div>
  );
}
