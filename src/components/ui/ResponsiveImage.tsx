import { getImageProps, type ImageProps } from 'next/image';
import { preload as preloadResource } from 'react-dom';
import { contentfulAvifLoader } from '@/lib/contentful/image-loader';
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
 * aspect-ratio box when cropping. Contentful images get an AVIF `<source>` with the WebP `<img>`
 * as fallback; root-relative files are served as-is.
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
  const cover = crop && ratio !== undefined;
  const common: ImageProps = {
    src: image.url,
    alt,
    sizes,
    ...(cover
      ? {
          fill: true,
          className: 'responsive-image__img responsive-image__img--cover',
          style: {
            objectPosition: focalPoint
              ? `${focalPoint.x * 100}% ${focalPoint.y * 100}%`
              : '50% 50%',
          },
        }
      : { width: image.width, height: image.height, className: 'responsive-image__img' }),
    ...(preload ? { loading: 'eager', fetchPriority: 'high' } : {}),
  };
  const { props: img } = getImageProps(common);
  const avif = image.url.startsWith('/')
    ? undefined
    : getImageProps({ ...common, loader: contentfulAvifLoader }).props;

  // Typed preload: browsers without AVIF skip it and fetch the WebP `<img>` instead, so neither
  // format is downloaded twice.
  if (preload) {
    preloadResource(avif?.src ?? img.src, {
      as: 'image',
      imageSrcSet: avif?.srcSet ?? img.srcSet,
      imageSizes: sizes,
      fetchPriority: 'high',
      ...(avif ? { type: 'image/avif' } : {}),
    });
  }

  return (
    <div
      className={['responsive-image', cover && `responsive-image--${ratio}`, className]
        .filter(Boolean)
        .join(' ')}
    >
      <picture className="responsive-image__picture">
        {avif ? <source type="image/avif" srcSet={avif.srcSet} sizes={sizes} /> : null}
        <img {...img} alt={alt} />
      </picture>
    </div>
  );
}
