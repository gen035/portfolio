import { z } from 'zod';
import { LAYOUT_VARIANTS } from '@/types/content';
import { assetLink, localized, single, type EntrySpec } from './fields';

export const UnsplashPhotoSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  created_at: z.iso.datetime({ offset: true }),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  likes: z.number().int().nonnegative(),
  description: z.string().nullable(),
  alt_description: z.string().nullable(),
  location: z.object({ name: z.string().nullable() }).nullish(),
  urls: z.object({ raw: z.url() }),
  links: z.object({ html: z.url() }),
});
export const UnsplashPhotosSchema = z.array(UnsplashPhotoSchema);
export type UnsplashPhoto = z.infer<typeof UnsplashPhotoSchema>;

const ALT_MAX = 250;

const clean = (value: string | null | undefined) => value?.trim() || undefined;

export const photoAssetId = (photo: UnsplashPhoto) => `unsplash-${photo.id}`;
export const photoEntryId = (photo: UnsplashPhoto) => `photo-${photo.id}`;

/** Original framing at a bounded size (Contentful image processing limits), JPEG. */
export function photoUploadUrl(photo: UnsplashPhoto): string {
  const url = new URL(photo.urls.raw);
  url.searchParams.set('fm', 'jpg');
  url.searchParams.set('q', '90');
  url.searchParams.set('w', String(Math.min(photo.width, 3200)));
  return url.toString();
}

/** Draft photograph entry; both locales get the English text and are flagged for FR review. */
export function photographEntry(photo: UnsplashPhoto, index: number): EntrySpec {
  const title = (clean(photo.description) ?? clean(photo.alt_description) ?? 'Untitled').slice(
    0,
    256,
  );
  const altText = (clean(photo.alt_description) ?? title).slice(0, ALT_MAX);
  const location = clean(photo.location?.name);
  return {
    id: photoEntryId(photo),
    contentTypeId: 'photograph',
    fields: {
      internalName: single(`Photo: ${title}`.slice(0, 255)),
      title: localized(title, title),
      altText: localized(altText, altText),
      ...(location ? { location: localized(location, location) } : {}),
      year: single(new Date(photo.created_at).getUTCFullYear()),
      image: single(assetLink(photoAssetId(photo))),
      layoutVariant: single(LAYOUT_VARIANTS[index % LAYOUT_VARIANTS.length]),
      crop: single(false),
      externalUrl: single(photo.links.html),
      license: single('unsplash'),
    },
  };
}

/** Most-liked photo that is clearly landscape or portrait (same thresholds as the mapper). */
export function pickFeatured(photos: readonly UnsplashPhoto[]): UnsplashPhoto | undefined {
  return photos
    .filter((photo) => {
      const ratio = photo.width / photo.height;
      return ratio > 1.05 || ratio < 0.95;
    })
    .reduce<UnsplashPhoto | undefined>(
      (best, photo) => (best === undefined || photo.likes > best.likes ? photo : best),
      undefined,
    );
}
