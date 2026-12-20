import { revalidateTag } from 'next/cache';
import { serverEnv } from '@/config/env.server';
import { revalidationProfile, tagForWebhook, WebhookBodySchema } from '@/lib/content/tags';
import { secretMatches } from '@/lib/security/secret';

/** Contentful webhook: Entry/Asset publish, unpublish and delete → targeted tag revalidation. */
export async function POST(request: Request) {
  const expected = serverEnv().CONTENTFUL_REVALIDATION_SECRET;
  if (!secretMatches(request.headers.get('x-revalidation-secret'), expected)) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const parsed = WebhookBodySchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return Response.json({ error: 'invalid payload' }, { status: 400 });

  const tag = tagForWebhook(parsed.data);
  revalidateTag(tag, revalidationProfile(parsed.data));
  return Response.json({ revalidated: [tag] });
}
