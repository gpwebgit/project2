import type { AdFormData } from '../../lib/types';
import MediaUpload from '../MediaUpload';
import CommonFields from '../forms/CommonFields';

interface VideoAdFormProps {
  values: AdFormData;
  onChange: (field: keyof AdFormData, value: unknown) => void;
  errors?: Partial<Record<keyof AdFormData, string>>;
}

export default function VideoAdForm({ values, onChange, errors }: VideoAdFormProps) {
  return (
    <div>
      <MediaUpload
        accept="video"
        previewUrl={values.mediaPreview}
        onUploadComplete={(result) => {
          onChange('videoId', result.videoId);
          onChange('mediaPreview', result.previewUrl);
          onChange('imageHash', undefined);
        }}
        onRemove={() => {
          onChange('videoId', undefined);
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
