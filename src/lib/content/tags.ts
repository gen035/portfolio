import { z } from 'zod';

/** Data-cache tags attached to Contentful fetches; `contentful` is on every request. */
export const CONTENT_TAGS = {
  all: 'contentful',
  site: 'contentful:site',
  legal: 'contentful:legal',
  messages: 'contentful:messages',
} as const;

export type ContentTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS];

const SITE_TYPES = [
  'heroSection',
  'engineeringSection',
  'professionalDetail',
  'photographySection',
  'photograph',
  'contactSection',
  'homePage',
];

/** The subset of a Contentful webhook body we rely on (Entry/Asset publish, unpublish, delete). */
export const WebhookBodySchema = z.object({
  sys: z.object({
    type: z.enum(['Entry', 'DeletedEntry', 'Asset', 'DeletedAsset']),
    contentType: z.object({ sys: z.object({ id: z.string() }) }).optional(),
  }),
});
export type WebhookBody = z.infer<typeof WebhookBodySchema>;

/**
 * Narrowest tag that covers every page using the changed content. Shared types (settings, SEO,
 * social links), assets and unknown types invalidate everything.
 */
export function tagForWebhook({ sys }: WebhookBody): ContentTag {
  if (sys.type === 'Asset' || sys.type === 'DeletedAsset') return CONTENT_TAGS.all;
  const id = sys.contentType?.sys.id;
  if (id === 'translations') return CONTENT_TAGS.messages;
  if (id === 'legalPage') return CONTENT_TAGS.legal;
  if (id && SITE_TYPES.includes(id)) return CONTENT_TAGS.site;
  return CONTENT_TAGS.all;
}

/** Publish: serve stale while regenerating. Unpublish/delete (Deleted*): expire immediately. */
export function revalidationProfile({ sys }: WebhookBody): 'max' | { expire: number } {
  return sys.type.startsWith('Deleted') ? { expire: 0 } : 'max';
}
