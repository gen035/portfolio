import { z } from 'zod';

// Zod's JIT probes `Function("")`, which the CSP (no 'unsafe-eval') blocks and browsers report as
// a violation. This module parses at import time, before any other schema, so the setting holds.
z.config({ jitless: true });

/** Treat empty strings (copied from .env.example) as unset. */
export const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

export const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional());
export const booleanFlag = z.preprocess(
  emptyToUndefined,
  z.enum(['true', 'false']).default('false'),
);

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.preprocess(
    emptyToUndefined,
    z.url({ protocol: /^https?$/ }).default('https://www.gen-migneron.com'),
  ),
  /** Vercel-provided: production | preview | development. Undefined locally. */
  NEXT_PUBLIC_VERCEL_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['production', 'preview', 'development']).optional(),
  ),
  NEXT_PUBLIC_EMAILJS_SERVICE_ID: optionalString,
  NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: optionalString,
  NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: optionalString,
  NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION: booleanFlag,
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^G-[A-Z0-9]+$/)
      .optional(),
  ),
  NEXT_PUBLIC_ENABLE_ANALYTICS: booleanFlag,
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;

// Each NEXT_PUBLIC_* key is referenced literally so Next inlines it into client bundles.
export const clientEnv: ClientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
  NEXT_PUBLIC_EMAILJS_SERVICE_ID: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
  NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
  NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION: process.env.NEXT_PUBLIC_EMAILJS_ALLOW_NON_PRODUCTION,
  NEXT_PUBLIC_GA_MEASUREMENT_ID: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
  NEXT_PUBLIC_ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS,
});
