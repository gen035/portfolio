import { IntlMessageFormat } from 'intl-messageformat';
import type { Messages } from 'next-intl';

type MessageAst = ReturnType<IntlMessageFormat['getAst']>;

/** Sorted placeholder names (and their ICU types) used anywhere in a message, including plurals. */
function argumentSignature(ast: MessageAst): string {
  const args = new Set<string>();
  const visit = (elements: MessageAst) => {
    for (const element of elements) {
      if (
        'value' in element &&
        typeof element.value === 'string' &&
        element.type !== 0 /* literal; pound elements carry no value */
      ) {
        args.add(`${element.value}:${element.type}`);
      }
      if ('options' in element) {
        for (const option of Object.values(element.options)) visit(option.value);
      }
      if ('children' in element) visit(element.children);
    }
  };
  visit(ast);
  return [...args].sort().join(',');
}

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
  const referenceValues = new Map(leaves(reference));
  for (const [key, value] of candidate) {
    if (typeof value !== 'string' || value.trim() === '') return null;
    const expected = referenceValues.get(key);
    let args: string;
    try {
      args = argumentSignature(new IntlMessageFormat(value, icuLocale).getAst());
    } catch {
      return null;
    }
    // Renamed or missing placeholders would render empty strings at runtime.
    if (
      typeof expected === 'string' &&
      args !== argumentSignature(new IntlMessageFormat(expected, icuLocale).getAst())
    ) {
      return null;
    }
  }
  // Same key set as the typed reference and string leaves: structurally a `Messages` object.
  return raw as Messages;
}
