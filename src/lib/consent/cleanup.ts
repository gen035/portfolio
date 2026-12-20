import { cookieRegistry, type CookieCategory, type CookieRegistryEntry } from '@/config/cookies';

const EXPIRED = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/';

function matches(name: string, entry: CookieRegistryEntry): boolean {
  return entry.match === 'exact' ? name === entry.name : name.startsWith(entry.name);
}

/** Host-only plus every domain a provider may have scoped the cookie to. */
function cookieDomains(): (string | null)[] {
  const host = window.location.hostname;
  return [null, ...new Set([host, `.${host}`, `.${host.replace(/^www\./, '')}`])];
}

function cookieNames(): string[] {
  return document.cookie
    .split(';')
    .map((pair) => pair.split('=')[0]?.trim() ?? '')
    .filter((name) => name !== '');
}

function deleteCookies(entry: CookieRegistryEntry): void {
  const domains = cookieDomains();
  for (const name of cookieNames()) {
    if (!matches(name, entry)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; ${EXPIRED}${domain ? `; domain=${domain}` : ''}`;
    }
  }
}

function deleteStorageKeys(storage: Storage, entry: CookieRegistryEntry): void {
  const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
  for (const key of keys) {
    if (key !== null && matches(key, entry)) storage.removeItem(key);
  }
}

function deleteDatabases(entry: CookieRegistryEntry): void {
  if (!('indexedDB' in window)) return;
  if (entry.match === 'exact') {
    window.indexedDB.deleteDatabase(entry.name);
    return;
  }
  void window.indexedDB.databases().then((databases) => {
    for (const { name } of databases) {
      if (name && matches(name, entry)) window.indexedDB.deleteDatabase(name);
    }
  });
}

function removeEntry(entry: CookieRegistryEntry): void {
  switch (entry.storageType) {
    case 'cookie':
      deleteCookies(entry);
      return;
    case 'localStorage':
      deleteStorageKeys(window.localStorage, entry);
      return;
    case 'sessionStorage':
      deleteStorageKeys(window.sessionStorage, entry);
      return;
    case 'indexedDB':
      deleteDatabases(entry);
      return;
  }
}

/** Deletes every registered cookie and storage item of a category (consent withdrawal). */
export function cleanupCategory(
  category: CookieCategory,
  registry: readonly CookieRegistryEntry[] = cookieRegistry,
): void {
  for (const entry of registry) {
    if (entry.category !== category) continue;
    try {
      removeEntry(entry);
    } catch {
      // Blocked storage cannot hold anything to clean up.
    }
  }
}
