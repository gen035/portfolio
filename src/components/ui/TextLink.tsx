import type { AnchorHTMLAttributes } from 'react';
import './TextLink.scss';

export type TextLinkTone = 'default' | 'quiet';

export function textLinkClassName(tone: TextLinkTone = 'default', className?: string): string {
  return ['text-link', tone === 'quiet' && 'text-link--quiet', className].filter(Boolean).join(' ');
}

/** Inline link for same-page anchors and plain URLs. Use i18n `Link` for localized routes. */
export function TextLink({
  tone,
  className,
  ...anchor
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; tone?: TextLinkTone }) {
  return <a className={textLinkClassName(tone, className)} {...anchor} />;
}
