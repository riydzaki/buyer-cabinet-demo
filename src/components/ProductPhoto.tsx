import { getProductPhoto } from '../data/photos';

interface ProductPhotoProps {
  id: number;
  label: string;
  onOpen?: () => void;
}

export function ProductPhoto({ id, label, onOpen }: ProductPhotoProps) {
  const photo = getProductPhoto(id);
  if (!onOpen) {
    return (
      <span className="thumb" aria-hidden="true">
        <img src={photo.src} alt="" width="64" height="48" decoding="async" />
      </span>
    );
  }

  return (
    <button
      type="button"
      className="thumb-btn"
      onClick={onOpen}
      aria-label={`Открыть фото и характеристики: ${label}`}
      title="Открыть фото и характеристики"
    >
      <img src={photo.src} alt="" width="64" height="48" decoding="async" />
    </button>
  );
}
