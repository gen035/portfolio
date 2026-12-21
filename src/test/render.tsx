import { render, type RenderOptions } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';
import { siteConfig } from '@/config/site';
import messagesEn from '@/content/snapshot/messages.en.json';
import messagesFr from '@/content/snapshot/messages.fr.json';
import type { AppLocale } from '@/i18n/routing';

const messages = { en: messagesEn, fr: messagesFr } as const;

export function renderWithIntl(
  ui: ReactElement,
  { locale = 'en', ...options }: { locale?: AppLocale } & Omit<RenderOptions, 'wrapper'> = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <NextIntlClientProvider
        locale={locale}
        messages={messages[locale]}
        timeZone={siteConfig.timeZone}
      >
        {children}
      </NextIntlClientProvider>
    ),
    ...options,
  });
}
