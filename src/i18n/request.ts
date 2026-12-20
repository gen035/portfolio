import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { siteConfig } from '@/config/site';
import { getMessages } from '@/lib/content';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: await getMessages(locale),
    timeZone: siteConfig.timeZone,
    onError: (error) => console.warn('[i18n]', error.code),
    // Never expose raw keys to visitors.
    getMessageFallback: () => '',
  };
});
