import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/Container';
import { RichText } from '@/components/ui/RichText';
import type { LegalPage as LegalPageData } from '@/types/content';
import './LegalPage.scss';

/**
 * Calendar date at noon UTC, so formatting in the site time zone (America/Toronto) never moves
 * it to the previous day.
 */
const calendarDate = (isoDate: string) => new Date(`${isoDate}T12:00:00Z`);

/** Privacy or cookie policy: title, effective and revision dates, rich-text body, appendix. */
export function LegalPage({ page, children }: { page: LegalPageData; children?: ReactNode }) {
  const t = useTranslations('legal');
  return (
    <Container>
      <article className="legal-page">
        <header className="legal-page__header">
          <h1 className="legal-page__title">{page.title}</h1>
          <p className="legal-page__dates meta">
            <span>{t('effective', { date: calendarDate(page.effectiveDate) })}</span>
            <span>{t('revised', { date: calendarDate(page.revisedDate) })}</span>
          </p>
        </header>
        <RichText document={page.body} variant="prose" />
        {children ? <div className="legal-page__appendix">{children}</div> : null}
      </article>
    </Container>
  );
}
