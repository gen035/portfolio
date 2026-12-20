import type { AppLocale } from '@/i18n/routing';

export type ContactTopic = 'role' | 'project' | 'photo' | 'hello';
export type OutboundDestination = 'github' | 'instagram' | 'unsplash' | 'linkedin' | 'other';
export type OutboundPlacement = 'engineering' | 'photography' | 'footer' | 'lightbox';
export type ContactSource = 'navigation' | 'section' | 'lightbox' | 'route';

/** Typed analytics events. Never include form values, names, emails or raw errors. */
export type AnalyticsEvent =
  | { name: 'resume_download'; params: { locale: AppLocale } }
  | { name: 'photography_navigate'; params: { source: 'hero' | 'navigation' } }
  | { name: 'photo_open'; params: { photo_id: string; photo_index: number } }
  | {
      name: 'outbound_click';
      params: { destination: OutboundDestination; placement: OutboundPlacement };
    }
  | { name: 'contact_open'; params: { source: ContactSource } }
  | { name: 'contact_submit'; params: { topic: ContactTopic } }
  | { name: 'contact_error'; params: { reason: 'network' | 'service' } }
  | { name: 'language_change'; params: { from: AppLocale; to: AppLocale } };

export type AnalyticsEventName = AnalyticsEvent['name'];
