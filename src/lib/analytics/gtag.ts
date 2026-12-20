declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Measurement ID gtag was configured for in this page life, and whether collection is on. */
let configuredId: string | null = null;
let active = false;

const disableFlag = (id: string) => `ga-disable-${id}`;

function ensureGtag(): (...args: unknown[]) => void {
  window.dataLayer ??= [];
  window.gtag ??= function gtag() {
    // gtag.js only processes `arguments` objects pushed to dataLayer, not arrays.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  return window.gtag;
}

/**
 * Starts (or resumes) collection after opt-in. Consent Mode v2 defaults are all denied;
 * only analytics_storage is granted. Page views are sent explicitly (App Router).
 */
export function initGtag(id: string): void {
  const gtag = ensureGtag();
  Reflect.deleteProperty(window, disableFlag(id));
  if (configuredId !== id) {
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, { send_page_view: false });
    configuredId = id;
  } else {
    gtag('consent', 'update', { analytics_storage: 'granted' });
  }
  active = true;
}

/** Stops collection on withdrawal. Storage cleanup is the consent provider's job. */
export function revokeGtag(id: string): void {
  active = false;
  if (!window.gtag) return;
  window.gtag('consent', 'update', { analytics_storage: 'denied' });
  Reflect.set(window, disableFlag(id), true);
}

export function isGtagActive(): boolean {
  return active;
}
