import { IntlMessageFormat } from 'intl-messageformat';
import type { Messages } from 'next-intl';

function leaves(value: unknown, prefix = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [[prefix, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

/**
 * Accepts a CMS dictionary only if it has exactly the reference key set and every value is a
 * non-empty, valid ICU message. Otherwise returns null so the caller keeps the snapshot
 * dictionary (raw keys are never shown to visitors).
 */
export function validateMessages(
  raw: unknown,
  reference: Messages,
  icuLocale: string,
): Messages | null {
  const candidate = leaves(raw);
  const expected = leaves(reference)
    .map(([key]) => key)
    .sort();
  const keys = candidate.map(([key]) => key).sort();
  if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) {
    return null;
  }
  for (const [, value] of candidate) {
    if (typeof value !== 'string' || value.trim() === '') return null;
    try {
      new IntlMessageFormat(value, icuLocale);
    } catch {
      return null;
    }
  }
  // Same key set as the typed reference and string leaves: structurally a `Messages` object.
  return raw as Messages;
}
