import type { MaterialInfo, MaterialSlug } from '../i18n/copy';

type Photo = {
  src: string;
  width: number;
  height: number;
  illustration?: boolean;
  contain?: boolean;
};

const photos: Record<MaterialSlug, Photo> = {
  'pet-flakes': { src: '/media/pet-material.webp', width: 1800, height: 1200 },
  'preform-regrind': { src: '/media/pet-preform-regrind-illustration.webp', width: 1200, height: 900, illustration: true },
  'pet-preforms': { src: '/media/pet-preforms.webp', width: 1400, height: 461, contain: true },
};

type MaterialPhotoProps = {
  material: MaterialInfo;
  illustrationLabel: string;
  priority?: boolean;
};

/** Material imagery illustrates the form; it does not represent a GAS inventory lot. */
export function MaterialPhoto({ material, illustrationLabel, priority = false }: MaterialPhotoProps) {
  const photo = photos[material.slug];

  return <figure className="material-photo">
    <div className={'material-photo-frame' + (photo.contain ? ' material-photo-contain' : '')}>
      <img
        src={photo.src}
        alt={photo.illustration ? `${illustrationLabel}: ${material.name}` : material.name}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
      />
    </div>
    {photo.illustration && <figcaption>{illustrationLabel}</figcaption>}
  </figure>;
}
