import type { ReactNode } from 'react';
import './Heading.scss';

export type HeadingLevel = 1 | 2 | 3 | 4;
export type HeadingVariant = 'section' | 'display';

/** Semantic heading; `variant` picks the typographic role independent of level. */
export function Heading({
  level,
  variant = 'section',
  id,
  className,
  children,
}: {
  level: HeadingLevel;
  variant?: HeadingVariant;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      id={id}
      className={['heading', `heading--${variant}`, className].filter(Boolean).join(' ')}
    >
      {children}
    </Tag>
  );
}

export type DisplaySize = 'xl' | 'l' | 'm';

/** Expressive serif display type; italic emphasis renders in the accent colour. */
export function DisplayText({
  as: Tag = 'p',
  size,
  id,
  className,
  tabIndex,
  children,
}: {
  as?: 'h1' | 'h2' | 'h3' | 'p';
  size: DisplaySize;
  id?: string;
  className?: string;
  tabIndex?: number;
  children: ReactNode;
}) {
  return (
    <Tag
      id={id}
      tabIndex={tabIndex}
      className={['display-text', `display-text--${size}`, className].filter(Boolean).join(' ')}
    >
      {children}
    </Tag>
  );
}
