import { siteConfig } from '@/config/site';
import type { Fields } from './client';

export const EN = siteConfig.contentfulLocales.en;
export const FR = siteConfig.contentfulLocales.fr;

/** Localized field value. */
export const localized = <T>(en: T, fr: T) => ({ [EN]: en, [FR]: fr });
/** Non-localized field value (stored under the default locale). */
export const single = <T>(value: T) => ({ [EN]: value });

export const entryLink = (id: string) => ({ sys: { type: 'Link', linkType: 'Entry', id } });
export const assetLink = (id: string) => ({ sys: { type: 'Link', linkType: 'Asset', id } });

export interface EntrySpec {
  id: string;
  contentTypeId: string;
  fields: Fields;
}
