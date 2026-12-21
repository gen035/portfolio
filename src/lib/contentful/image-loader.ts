import type { ImageLoaderProps } from 'next/image';

export default function contentfulImageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith('/')) return src;
  return `${src}?w=${width}&q=${quality ?? 75}&fm=webp`;
}
