import { clientEnv, type ClientEnv } from '@/config/env';

type AnalyticsEnv = Pick<
  ClientEnv,
  'NEXT_PUBLIC_ENABLE_ANALYTICS' | 'NEXT_PUBLIC_GA_MEASUREMENT_ID' | 'NEXT_PUBLIC_VERCEL_ENV'
>;

/** Analytics runs only when explicitly enabled, configured, and outside Vercel previews. */
export function isAnalyticsEnabled(env: AnalyticsEnv = clientEnv): boolean {
  return (
    env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true' &&
    !!env.NEXT_PUBLIC_GA_MEASUREMENT_ID &&
    (env.NEXT_PUBLIC_VERCEL_ENV === undefined || env.NEXT_PUBLIC_VERCEL_ENV === 'production')
  );
}

/** The GA4 measurement ID when analytics is enabled, otherwise null. */
export function getMeasurementId(env: AnalyticsEnv = clientEnv): string | null {
  return isAnalyticsEnabled(env) ? (env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? null) : null;
}
