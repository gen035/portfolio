import { useTranslations } from 'next-intl';
import { ResponsiveImage, type ImageRatio } from '@/components/ui/ResponsiveImage';
import type { LayoutVariant, Photograph as PhotographData } from '@/types/content';
import { ImageCaption } from './ImageCaption';
import { PhotographTrigger } from './PhotographTrigger';
import './Photograph.scss';

/** Ratio used when an editor enables cropping (original framing otherwise). */
const VARIANT_RATIO: Record<LayoutVariant, ImageRatio> = {
  'wide-start': 'landscape',
  'narrow-end': 'portrait',
  'narrow-offset': 'portrait',
  'wide-end-drop': 'landscape',
  'medium-start': 'square',
  'slim-center': 'tall',
  'slim-end': 'tall',
};

const VARIANT_SIZES: Record<LayoutVariant, string> = {
  'wide-start': '(min-width: 55rem) 58vw, 100vw',
  'wide-end-drop': '(min-width: 55rem) 58vw, 100vw',
  'medium-start': '(min-width: 55rem) 42vw, (min-width: 35rem) 50vw, 100vw',
  'narrow-end': '(min-width: 55rem) 33vw, (min-width: 35rem) 50vw, 100vw',
  'narrow-offset': '(min-width: 55rem) 33vw, (min-width: 35rem) 50vw, 100vw',
  'slim-center': '(min-width: 55rem) 25vw, (min-width: 35rem) 50vw, 100vw',
  'slim-end': '(min-width: 55rem) 25vw, (min-width: 35rem) 50vw, 100vw',
};

/**
 * Captioned photograph. In the gallery (`interactive`) the image opens the lightbox; the hero
 * passes `frame` to force a ratio and `preload` for the LCP image.
 */
export function Photograph({
  photo,
  index,
  interactive = false,
  showIndex = true,
  frame,
  sizes,
  preload = false,
  className,
}: {
  photo: PhotographData;
  /** 1-based display position. */
  index: number;
  interactive?: boolean;
  /** Prefix the caption with the zero-padded index (gallery); the hero shows the title only. */
  showIndex?: boolean;
  frame?: ImageRatio;
  sizes?: string;
  preload?: boolean;
  className?: string;
}) {
  const t = useTranslations('photography');
  const crop = frame !== undefined || photo.crop;
  const image = (
    <ResponsiveImage
      image={photo.image}
      alt={photo.altText}
      sizes={sizes ?? VARIANT_SIZES[photo.layoutVariant]}
      crop={crop}
      ratio={frame ?? VARIANT_RATIO[photo.layoutVariant]}
      focalPoint={photo.focalPoint}
      preload={preload}
      className="photograph__frame"
    />
  );
  return (
    <figure
      className={['photograph', `photograph--${photo.layoutVariant}`, className]
        .filter(Boolean)
        .join(' ')}
    >
      {interactive ? (
        <PhotographTrigger
          index={index - 1}
          photoId={photo.id}
          label={t('openPhoto', { index: String(index).padStart(2, '0'), title: photo.title })}
        >
          {image}
        </PhotographTrigger>
      ) : (
        image
      )}
      <ImageCaption
        index={showIndex ? index : undefined}
        title={photo.title}
        location={photo.location}
        year={photo.year}
      />
    </figure>
  );
}
