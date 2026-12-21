// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { clientEnvSchema } from './env';
import { serverEnvSchema } from './env.server';

/** Set by Vercel; never declared in .env.example. */
const VERCEL_PROVIDED: Record<string, true> = { VERCEL_ENV: true, NEXT_PUBLIC_VERCEL_ENV: true };
/** Read only by local contentful/scripts (migrations, seed, photo import), never by the app. */
const LOCAL_SCRIPT_KEYS = ['CONTENTFUL_MANAGEMENT_TOKEN', 'UNSPLASH_CLIENT_ID'];

describe('.env.example', () => {
  const lines = readFileSync(new URL('../../.env.example', import.meta.url), 'utf8').split('\n');
  const declared = lines
    .filter((line) => /^[A-Z][A-Z0-9_]*=/.test(line))
    .map((line) => line.slice(0, line.indexOf('=')));

  it('declares exactly the validated app variables plus local script keys', () => {
    const appKeys = [
      ...Object.keys(clientEnvSchema.shape),
      ...Object.keys(serverEnvSchema.shape),
    ].filter((key) => !VERCEL_PROVIDED[key]);
    expect([...declared].sort()).toEqual([...appKeys, ...LOCAL_SCRIPT_KEYS].sort());
  });

  it('ships without values except documented defaults', () => {
    const withValues = lines.filter((line) => /^[A-Z][A-Z0-9_]*=.+/.test(line));
    expect(withValues).toEqual([
      'CONTENTFUL_ENVIRONMENT=master',
      'CONTENT_SOURCE=contentful',
      'NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION=false',
      'NEXT_PUBLIC_ENABLE_ANALYTICS=false',
    ]);
  });
});
