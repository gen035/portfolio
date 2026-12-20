// @vitest-environment node
import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';
import { ContentSnapshotSchema } from '@/types/content';
import messagesEn from './snapshot/messages.en.json';
import messagesFr from './snapshot/messages.fr.json';
import siteEn from './snapshot/site.en.json';
import siteFr from './snapshot/site.fr.json';

function flatten(value: unknown, prefix = ''): Map<string, unknown> {
  const out = new Map<string, unknown>();
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) {
      for (const [k, v] of flatten(child, prefix ? `${prefix}.${key}` : key)) out.set(k, v);
    }
  } else {
    out.set(prefix, value);
  }
  return out;
}

describe('content snapshot', () => {
  it.each([
    ['en', siteEn],
    ['fr', siteFr],
  ])('site.%s.json matches ContentSnapshotSchema', (_locale, site) => {
    const result = ContentSnapshotSchema.safeParse(site);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it('EN and FR message key sets are identical', () => {
    expect([...flatten(messagesFr).keys()].sort()).toEqual([...flatten(messagesEn).keys()].sort());
  });

  it.each([
    ['en-CA', messagesEn],
    ['fr-CA', messagesFr],
  ])('every %s message is a non-empty valid ICU string', (locale, messages) => {
    for (const [key, value] of flatten(messages)) {
      expect(typeof value, key).toBe('string');
      expect(String(value).trim(), key).not.toBe('');
      expect(() => new IntlMessageFormat(String(value), locale), key).not.toThrow();
    }
  });
});
