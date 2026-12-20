import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { serverEnv } from '@/config/env.server';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { secretMatches } from '@/lib/security/secret';

const QuerySchema = z.object({
  secret: z.string(),
  locale: z.enum(routing.locales).default(routing.defaultLocale),
  path: z.enum(['/', '/privacy-policy', '/cookie-policy']).default('/'),
});

/** Contentful preview URL: enables Draft Mode, then opens the localized page. */
export async function GET(request: Request) {
  const query = QuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success || !secretMatches(query.data.secret, serverEnv().CONTENTFUL_PREVIEW_SECRET)) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  (await draftMode()).enable();
  redirect(getPathname({ locale: query.data.locale, href: query.data.path }));
}
