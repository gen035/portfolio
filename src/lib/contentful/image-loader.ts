import type { ImageLoaderProps } from 'next/image';

function contentfulImageUrl(
  { src, width, quality }: ImageLoaderProps,
  format: 'webp' | 'avif',
): string {
  if (src.startsWith('/')) return src;
  return `${src}?w=${width}&q=${quality ?? 75}&fm=${format}`;
}

/** Configured loader (`next.config.ts`): WebP, the fallback every supported browser decodes. */
export default function contentfulImageLoader(props: ImageLoaderProps): string {
  return contentfulImageUrl(props, 'webp');
}

/** AVIF `<source>` for browsers that support it: 30–50% smaller than WebP at the same quality. */
export function contentfulAvifLoader(props: ImageLoaderProps): string {
  return contentfulImageUrl(props, 'avif');
}
