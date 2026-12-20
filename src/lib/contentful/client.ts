import 'server-only';
import { z } from 'zod';
import { serverEnv } from '@/config/env.server';
import type { TypedDocumentString } from './__generated__/graphql';

/** Request failure; the message carries status and error codes only, never tokens or URLs. */
export class ContentfulError extends Error {
  override name = 'ContentfulError';
}

const ResponseSchema = z.object({
  data: z.unknown().optional(),
  errors: z
    .array(
      z.object({
        message: z.string(),
        extensions: z.object({ contentful: z.object({ code: z.string() }).optional() }).optional(),
      }),
    )
    .optional(),
});

/**
 * Missing references (draft or deleted links) come back as errors next to partial data; the
 * mappers drop or reject those fields. Any other error fails the request.
 */
const TOLERATED_CODES: Readonly<Record<string, true>> = {
  UNRESOLVABLE_LINK: true,
  UNRESOLVABLE_RESOURCE_LINK: true,
};

export async function contentfulRequest<TResult, TVariables>(
  document: TypedDocumentString<TResult, TVariables>,
  variables: TVariables,
  { preview, tags }: { preview: boolean; tags: string[] },
): Promise<TResult> {
  const env = serverEnv();
  const token = preview ? env.CONTENTFUL_PREVIEW_TOKEN : env.CONTENTFUL_DELIVERY_TOKEN;
  if (!env.CONTENTFUL_SPACE_ID || !token) {
    throw new ContentfulError(`missing ${preview ? 'preview' : 'delivery'} configuration`);
  }
  const response = await fetch(
    `https://graphql.contentful.com/content/v1/spaces/${env.CONTENTFUL_SPACE_ID}/environments/${env.CONTENTFUL_ENVIRONMENT}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ query: document.toString(), variables }),
      ...(preview ? { cache: 'no-store' } : { cache: 'force-cache', next: { tags } }),
    },
  );
  if (!response.ok) throw new ContentfulError(`HTTP ${response.status}`);

  const body = ResponseSchema.parse(await response.json());
  const codes = (body.errors ?? []).map((error) => error.extensions?.contentful?.code ?? 'UNKNOWN');
  if (codes.some((code) => !TOLERATED_CODES[code]) || body.data == null) {
    throw new ContentfulError(`GraphQL errors: ${[...new Set(codes)].join(', ') || 'no data'}`);
  }
  // Shape guaranteed by the typed document; mappers validate the domain result with zod.
  return body.data as TResult;
}
