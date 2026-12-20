import Image from 'next/image';
import type { FocalPoint, ImageAsset } from '@/types/content';
import './ResponsiveImage.scss';

export type ImageRatio = 'landscape' | 'portrait' | 'square' | 'tall';

interface ResponsiveImageProps {
  image: ImageAsset;
  alt: string;
  sizes: string;
  /** Crop to `ratio` with object-fit: cover. Default keeps the original framing. */
  crop?: boolean;
  ratio?: ImageRatio;
  focalPoint?: FocalPoint;
  /** Preload and fetch eagerly: use only for the LCP image. */
  preload?: boolean;
  className?: string;
}

/**
 * Reserves layout space before load: intrinsic width/height by default, or a fixed
 * aspect-ratio box when cropping.
 */
export function ResponsiveImage({
  image,
  alt,
  sizes,
  crop = false,
  ratio,
  focalPoint,
  preload = false,
  className,
}: ResponsiveImageProps) {
  if (crop && ratio) {
    const objectPosition = focalPoint ? `${focalPoint.x * 100}% ${focalPoint.y * 100}%` : '50% 50%';
    return (
      <div
        className={['responsive-image', `responsive-image--${ratio}`, className]
          .filter(Boolean)
          .join(' ')}
      >
        <Image
          className="responsive-image__img responsive-image__img--cover"
          src={image.url}
          alt={alt}
          sizes={sizes}
          fill
          preload={preload}
          fetchPriority={preload ? 'high' : undefined}
          style={{ objectPosition }}
        />
      </div>
    );
  }

  return (
    <div className={['responsive-image', className].filter(Boolean).join(' ')}>
      <Image
        className="responsive-image__img"
        src={image.url}
        alt={alt}
        sizes={sizes}
        width={image.width}
        height={image.height}
        preload={preload}
        fetchPriority={preload ? 'high' : undefined}
      />
    </div>
  );
}
