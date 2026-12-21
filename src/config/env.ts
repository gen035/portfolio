/**
 * Client environment, validated once at import; an invalid value fails the build. Plain checks
 * instead of zod: zod's core cannot be tree-shaken and cost ~20 KB gzipped on every page for these
 * eight variables. Errors name keys, never values.
 */

const VERCEL_ENVS = ['production', 'preview', 'development'] as const;
const FLAGS = ['true', 'false'] as const;
type Flag = (typeof FLAGS)[number];

export interface ClientEnv {
  NEXT_PUBLIC_SITE_URL: string;
  /** Vercel-provided: production | preview | development. Undefined locally. */
  NEXT_PUBLIC_VERCEL_ENV?: (typeof VERCEL_ENVS)[number];
  NEXT_PUBLIC_EMAILJS_SERVICE_ID?: string;
  NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?: string;
  NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?: string;
  NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION: Flag;
  NEXT_PUBLIC_GA_MEASUREMENT_ID?: string;
  NEXT_PUBLIC_ENABLE_ANALYTICS: Flag;
}

/** Empty strings (copied from .env.example) count as unset. */
function readOptional(value: string | undefined): string | undefined {
  return value === '' ? undefined : value;
}

function readOneOf<T extends string>(
  key: string,
  value: string | undefined,
  allowed: readonly T[],
): T | undefined {
  const set = readOptional(value);
  if (set === undefined) return undefined;
  const match = allowed.find((option) => option === set);
  if (match === undefined) throw new Error(`${key} must be one of: ${allowed.join(', ')}`);
  return match;
}

function readSiteUrl(value: string | undefined): string {
  const set = readOptional(value);
  if (set === undefined) return 'https://www.gen-migneron.com';
  const protocol = URL.canParse(set) ? new URL(set).protocol : '';
  if (protocol !== 'http:' && protocol !== 'https:') {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an http(s) URL');
  }
  return set;
}

function readMeasurementId(value: string | undefined): string | undefined {
  const set = readOptional(value);
  if (set !== undefined && !/^G-[A-Z0-9]+$/.test(set)) {
    throw new Error('NEXT_PUBLIC_GA_MEASUREMENT_ID must be a GA4 ID (G-…)');
  }
  return set;
}

// Each NEXT_PUBLIC_* key is referenced literally so Next inlines it into client bundles.
export const clientEnv: ClientEnv = {
  NEXT_PUBLIC_SITE_URL: readSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  NEXT_PUBLIC_VERCEL_ENV: readOneOf(
    'NEXT_PUBLIC_VERCEL_ENV',
    process.env.NEXT_PUBLIC_VERCEL_ENV,
    VERCEL_ENVS,
  ),
  NEXT_PUBLIC_EMAILJS_SERVICE_ID: readOptional(process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID),
  NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: readOptional(process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID),
  NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: readOptional(process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY),
  NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION:
    readOneOf(
      'NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION',
      process.env.NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION,
      FLAGS,
    ) ?? 'false',
  NEXT_PUBLIC_GA_MEASUREMENT_ID: readMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID),
  NEXT_PUBLIC_ENABLE_ANALYTICS:
    readOneOf('NEXT_PUBLIC_ENABLE_ANALYTICS', process.env.NEXT_PUBLIC_ENABLE_ANALYTICS, FLAGS) ??
    'false',
};
