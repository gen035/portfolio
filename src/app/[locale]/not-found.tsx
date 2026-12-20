import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/layout/Container';
import { buttonClassName } from '@/components/ui/Button';
import { DisplayText } from '@/components/ui/Heading';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');
  return (
    <Container className="py-section-bottom">
      {/* React hoists <title> into <head>; not-found pages have no generateMetadata. */}
      <title>{t('title')}</title>
      <DisplayText as="h1" size="m">
        {t('title')}
      </DisplayText>
      <p className="text-ink-2 mt-4 mb-8">{t('body')}</p>
      <Link href="/" className={buttonClassName({ variant: 'line' })}>
        {t('backHome')}
      </Link>
    </Container>
  );
}
