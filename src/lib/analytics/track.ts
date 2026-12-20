import type { AppLocale } from '@/i18n/routing';
import { isAnalyticsEnabled } from './enabled';
import type { AnalyticsEvent } from './events';
import { isGtagActive } from './gtag';

function send(name: string, params: object): void {
  if (!isAnalyticsEnabled() || !isGtagActive()) return;
  window.gtag?.('event', name, params);
}

/** Sends a typed event; a no-op unless analytics is enabled and the visitor opted in. */
export function track(event: AnalyticsEvent): void {
  send(event.name, event.params);
}

export function trackPageView(params: {
  page_location: string;
  page_title: string;
  language: AppLocale;
}): void {
  send('page_view', params);
}
