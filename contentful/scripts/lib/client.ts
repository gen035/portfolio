import { isDeepStrictEqual } from 'node:util';
import {
  createClient,
  isDraft,
  isUpdated,
  type AssetProps,
  type EntryProps,
  type PlainClientAPI,
} from 'contentful-management';
import type { CmaEnv } from './env';

export type CmaClient = PlainClientAPI;
/** Entry fields keyed by field id, then by locale. */
export type Fields = Record<string, unknown>;

export function createCmaClient(env: CmaEnv): CmaClient {
  return createClient(
    { accessToken: env.accessToken },
    { type: 'plain', defaults: { spaceId: env.spaceId, environmentId: env.environmentId } },
  );
}

/** contentful-sdk-core names HTTP errors after the API `sys.id` (e.g. `NotFound`). */
export function isNotFound(error: unknown): boolean {
  return error instanceof Error && error.name === 'NotFound';
}

/**
 * One-line, secret-free summary of a CMA error. The SDK message is JSON that also carries the
 * request (headers are obscured by the SDK); only status, message and validation details are kept.
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  try {
    const data: unknown = JSON.parse(error.message);
    if (typeof data === 'object' && data !== null) {
      const status = 'status' in data ? String(data.status) : '';
      const message = 'message' in data ? String(data.message) : '';
      const details = 'details' in data ? JSON.stringify(data.details) : '';
      return [error.name, status, message, details].filter(Boolean).join(' · ');
    }
  } catch {
    // Not an SDK error payload.
  }
  return `${error.name}: ${error.message}`;
}

export async function getEntryOrNull(
  client: CmaClient,
  entryId: string,
): Promise<EntryProps<Fields> | null> {
  try {
    return await client.entry.get({ entryId });
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export async function getAssetOrNull(
  client: CmaClient,
  assetId: string,
): Promise<AssetProps | null> {
  try {
    return await client.asset.get({ assetId });
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export type UpsertResult = {
  entry: EntryProps<Fields>;
  change: 'created' | 'updated' | 'unchanged';
};

/**
 * Creates the entry with a fixed ID, or merges `fields` over the existing fields (fields that are
 * not passed — e.g. links filled by another script or by editors — are preserved).
 */
export async function upsertEntry(
  client: CmaClient,
  { id, contentTypeId, fields }: { id: string; contentTypeId: string; fields: Fields },
): Promise<UpsertResult> {
  const existing = await getEntryOrNull(client, id);
  if (!existing) {
    const entry = await client.entry.createWithId({ entryId: id, contentTypeId }, { fields });
    return { entry, change: 'created' };
  }
  const merged = { ...existing.fields, ...fields };
  if (isDeepStrictEqual(merged, existing.fields)) return { entry: existing, change: 'unchanged' };
  const entry = await client.entry.update({ entryId: id }, { ...existing, fields: merged });
  return { entry, change: 'updated' };
}

/** Publishes when the entry is a draft or has unpublished changes; returns the latest version. */
export async function publishEntry(
  client: CmaClient,
  entry: EntryProps<Fields>,
): Promise<EntryProps<Fields>> {
  if (!isDraft(entry) && !isUpdated(entry)) return entry;
  return client.entry.publish({ entryId: entry.sys.id }, entry);
}

export async function publishAsset(client: CmaClient, asset: AssetProps): Promise<AssetProps> {
  if (!isDraft(asset) && !isUpdated(asset)) return asset;
  return client.asset.publish({ assetId: asset.sys.id }, asset);
}

/** Runs a script entry point with a clean, secret-free failure message and exit code 1. */
export function runScript(main: () => Promise<void>): void {
  main().catch((error: unknown) => {
    console.error(`✖ ${describeError(error)}`);
    process.exitCode = 1;
  });
}
