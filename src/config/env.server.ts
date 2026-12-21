import 'server-only';
import { z } from 'zod';

/** Treat empty strings (copied from .env.example) as unset. */
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);
const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional());

export const serverEnvSchema = z
  .object({
    CONTENT_SOURCE: z.preprocess(
      emptyToUndefined,
      z.enum(['contentful', 'snapshot']).default('contentful'),
    ),
    /** Test-only alternate snapshot directory; read only when CONTENT_SOURCE=snapshot. */
    CONTENT_SNAPSHOT_DIR: optionalString,
    CONTENTFUL_SPACE_ID: optionalString,
    CONTENTFUL_ENVIRONMENT: z.preprocess(emptyToUndefined, z.string().min(1).default('master')),
    CONTENTFUL_DELIVERY_TOKEN: optionalString,
    CONTENTFUL_PREVIEW_TOKEN: optionalString,
    CONTENTFUL_PREVIEW_SECRET: optionalString,
    CONTENTFUL_REVALIDATION_SECRET: optionalString,
    VERCEL_ENV: z.preprocess(
      emptyToUndefined,
      z.enum(['production', 'preview', 'development']).optional(),
    ),
  })
  .superRefine((env, ctx) => {
    if (env.CONTENT_SOURCE !== 'contentful') return;
    for (const key of ['CONTENTFUL_SPACE_ID', 'CONTENTFUL_DELIVERY_TOKEN'] as const) {
      if (!env[key]) {
        ctx.addIssue({
          code: 'custom',
          path: [key],
          message: `${key} is required when CONTENT_SOURCE=contentful`,
        });
      }
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/** Validated server-only environment. Error messages name keys, never values. */
export function serverEnv(): ServerEnv {
  cached ??= serverEnvSchema.parse(process.env);
  return cached;
}
