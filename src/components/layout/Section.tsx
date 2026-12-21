import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Heading } from '@/components/ui/Heading';
import { Container } from './Container';
import './Section.scss';

/** Zero-padded visual index (`01`); assistive technology hears "Section 1". */
export function SectionIndex({ number }: { number: number }) {
  const t = useTranslations('sections');
  return (
    <p className="section-index meta">
      <span aria-hidden="true">{String(number).padStart(2, '0')}</span>
      <span className="visually-hidden">{t('index', { number })}</span>
    </p>
  );
}

export function SectionDivider({ className }: { className?: string }) {
  return <hr className={['section-divider', className].filter(Boolean).join(' ')} />;
}

/**
 * Numbered home-page part (mockup `section.part`): ink top rule, index + heading in an offset
 * `1fr 2fr` head grid from md, then the section body. Without `heading` (contact part) the body
 * lays out the index itself and must render an element with id `${id}-heading`.
 */
export function Section({
  id,
  index,
  heading,
  children,
}: {
  /** Anchor target; identical in both locales so language switches keep `#id`. */
  id: string;
  index: number;
  heading?: ReactNode;
  children: ReactNode;
}) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="section">
      <Container>
        <div className="section__inner">
          {heading === undefined ? null : (
            <div className="section__head">
              <SectionIndex number={index} />
              <Heading level={2} id={headingId}>
                {heading}
              </Heading>
            </div>
          )}
          {children}
        </div>
      </Container>
    </section>
  );
}
