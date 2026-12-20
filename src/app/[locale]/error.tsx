'use client';

import { useTranslations } from 'next-intl';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { DisplayText } from '@/components/ui/Heading';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('error');
  return (
    <Container className="py-section-bottom">
      <DisplayText as="h1" size="m">
        {t('title')}
      </DisplayText>
      <p className="text-ink-2 mt-4 mb-8">{t('body')}</p>
      <Button variant="line" onClick={reset}>
        {t('retry')}
      </Button>
    </Container>
  );
}
