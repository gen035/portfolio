import { loadEnvConfig } from '@next/env';

export type CmaEnv = {
  spaceId: string;
  environmentId: string;
  accessToken: string;
};

export class MissingEnvError extends Error {
  override name = 'MissingEnvError';

  constructor(readonly keys: readonly string[]) {
    super(`Missing required environment variables: ${keys.join(', ')} (set them in .env.local).`);
  }
}

let loaded = false;

/** Loads `.env*` files once, the same way Next.js does. */
function loadEnv(): void {
  if (loaded) return;
  loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error });
  loaded = true;
}

/** Returns the requested variables or throws naming every missing key (never the values). */
export function requireEnv<K extends string>(keys: readonly K[]): Record<K, string> {
  loadEnv();
  const missing = keys.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) throw new MissingEnvError(missing);
  return Object.fromEntries(keys.map((key) => [key, process.env[key]?.trim() ?? ''])) as Record<
    K,
    string
  >;
}

/** Content Management API settings shared by every contentful/scripts command. */
export function cmaEnv(): CmaEnv {
  loadEnv();
  const env = requireEnv(['CONTENTFUL_SPACE_ID', 'CONTENTFUL_MANAGEMENT_TOKEN']);
  return {
    spaceId: env.CONTENTFUL_SPACE_ID,
    environmentId: process.env.CONTENTFUL_ENVIRONMENT?.trim() || 'master',
    accessToken: env.CONTENTFUL_MANAGEMENT_TOKEN,
  };
}
