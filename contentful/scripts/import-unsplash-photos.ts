import { ensureAsset, type FileSource } from './lib/assets';
import { createCmaClient, describeError, publishAsset, runScript, upsertEntry } from './lib/client';
import { cmaEnv, requireEnv } from './lib/env';
import { EN, FR, entryLink, single } from './lib/fields';
import {
  photoAssetId,
  photoEntryId,
  photographEntry,
  photoUploadUrl,
  pickFeatured,
  UnsplashPhotosSchema,
  type UnsplashPhoto,
} from './lib/unsplash';

const UNSPLASH_USER = 'gen035';
const GALLERY_SIZE = 7;

async function fetchPhotos(clientId: string): Promise<UnsplashPhoto[]> {
  const response = await fetch(
    `https://api.unsplash.com/users/${UNSPLASH_USER}/photos?per_page=30&order_by=latest`,
    { headers: { Authorization: `Client-ID ${clientId}`, 'Accept-Version': 'v1' } },
  );
  if (!response.ok) throw new Error(`Unsplash API responded ${response.status}`);
  return UnsplashPhotosSchema.parse(await response.json());
}

runScript(async () => {
  const { UNSPLASH_CLIENT_ID } = requireEnv(['UNSPLASH_CLIENT_ID']);
  const client = createCmaClient(cmaEnv());
  const photos = await fetchPhotos(UNSPLASH_CLIENT_ID);
  if (photos.length === 0) throw new Error(`No photos found for @${UNSPLASH_USER}`);

  for (const [index, photo] of photos.entries()) {
    const id = photoAssetId(photo);
    const meta = { contentType: 'image/jpeg', fileName: `${photo.id}.jpg` };
    const title = { [EN]: photo.id, [FR]: photo.id };
    const withSource = (source: FileSource) => ({
      id,
      title,
      files: { [EN]: source, [FR]: source },
    });

    let result;
    try {
      result = await ensureAsset(client, withSource({ ...meta, url: photoUploadUrl(photo) }));
    } catch (error) {
      // Upload-from-URL rejected or processing timed out: upload the bytes instead.
      console.warn(`asset ${id}: URL upload failed (${describeError(error)}), uploading file`);
      const response = await fetch(photoUploadUrl(photo));
      if (!response.ok) throw new Error(`Download of ${photo.id} responded ${response.status}`);
      const data = await response.arrayBuffer();
      result = await ensureAsset(client, withSource({ ...meta, data }));
    }
    await publishAsset(client, result.asset);

    const { change } = await upsertEntry(client, photographEntry(photo, index));
    console.log(`photo ${photoEntryId(photo)}: asset ${result.change}, entry ${change} (draft)`);
  }

  const gallery = photos.slice(0, GALLERY_SIZE);
  await upsertEntry(client, {
    id: 'photographySection',
    contentTypeId: 'photographySection',
    fields: { photographs: single(gallery.map((photo) => entryLink(photoEntryId(photo)))) },
  });
  const featured = pickFeatured(photos) ?? photos[0];
  if (featured) {
    await upsertEntry(client, {
      id: 'heroSection',
      contentTypeId: 'heroSection',
      fields: { featuredPhotograph: single(entryLink(photoEntryId(featured))) },
    });
  }

  console.log(
    [
      '',
      `Imported ${photos.length} photos; gallery = first ${gallery.length}; featured = ${featured ? photoEntryId(featured) : 'none'}.`,
      'Needs FR review (title/alt text copied from English):',
      ...photos.map((photo) => `  - ${photoEntryId(photo)}`),
      'Entries are drafts: curate layout variant/crop/focal point, then publish.',
    ].join('\n'),
  );
});
