import type { AssetProps } from 'contentful-management';
import { getAssetOrNull, type CmaClient } from './client';

/** A file for one locale: a public URL Contentful fetches itself, or bytes uploaded first. */
export type FileSource = { contentType: string; fileName: string } & (
  { url: string } | { data: ArrayBuffer }
);

type AssetFile = AssetProps['fields']['file'][string];

async function toAssetFile(client: CmaClient, source: FileSource): Promise<AssetFile> {
  const { contentType, fileName } = source;
  if ('url' in source) return { contentType, fileName, upload: source.url };
  const upload: { sys: { id: string } } = await client.upload.create({}, { file: source.data });
  return {
    contentType,
    fileName,
    uploadFrom: { sys: { type: 'Link', linkType: 'Upload', id: upload.sys.id } },
  };
}

/** True when every locale already holds a processed file with the expected name. */
function isCurrent(asset: AssetProps, files: Record<string, FileSource>): boolean {
  return Object.entries(files).every(([locale, source]) => {
    const file = asset.fields.file[locale];
    return file?.url !== undefined && file.fileName === source.fileName;
  });
}

/**
 * Creates or replaces the asset with a fixed ID and processes every locale. Existing assets whose
 * files are already processed with the same names are returned unchanged (idempotent re-runs).
 */
export async function ensureAsset(
  client: CmaClient,
  {
    id,
    title,
    files,
  }: { id: string; title: Record<string, string>; files: Record<string, FileSource> },
): Promise<{ asset: AssetProps; change: 'created' | 'updated' | 'unchanged' }> {
  const existing = await getAssetOrNull(client, id);
  if (existing && isCurrent(existing, files)) return { asset: existing, change: 'unchanged' };

  const file: Record<string, AssetFile> = {};
  for (const [locale, source] of Object.entries(files)) {
    file[locale] = await toAssetFile(client, source);
  }
  const fields = { ...existing?.fields, title, file };
  const saved = existing
    ? await client.asset.update({ assetId: id }, { ...existing, fields })
    : await client.asset.createWithId({ assetId: id }, { fields });
  const asset = await client.asset.processForAllLocales({}, saved, {
    processingCheckWait: 2000,
    processingCheckRetries: 15,
  });
  return { asset, change: existing ? 'updated' : 'created' };
}
