import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import './SiteLogo.scss';

/** Typographic wordmark: first name plain, family names in muted italic (hidden below sm). */
export function SiteLogo({ ownerName }: { ownerName: string }) {
  const t = useTranslations('navigation');
  const [first = ownerName, ...rest] = ownerName.split(' ');
  return (
    <Link href="/" className="site-logo" aria-label={t('home', { name: ownerName })}>
      {first}
      {rest.length > 0 ? (
        <>
          {' '}
          <em className="site-logo__rest">{rest.join(' ')}</em>
        </>
      ) : null}
    </Link>
  );
}
