import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { TrackedLink } from '@/components/ui/TrackedLink';
import { getPathname } from '@/i18n/navigation';
import './Navigation.scss';

/**
 * Main navigation. Section links point at home-page anchors (plain `<a>`, so they also work from
 * legal pages); `contact` is the contact trigger supplied by the layout.
 */
export function Navigation({
  contact,
  variant,
}: {
  contact: ReactNode;
  /** `bar`: horizontal desktop list; `menu`: stacked list inside MobileNavigation. */
  variant: 'bar' | 'menu';
}) {
  const t = useTranslations('navigation');
  const home = getPathname({ locale: useLocale(), href: '/' });
  return (
    <nav aria-label={t('main')} className={`navigation navigation--${variant}`}>
      <ul className="navigation__list">
        <li>
          <a className="navigation__link" href={`${home}#engineering`}>
            {t('engineering')}
          </a>
        </li>
        <li>
          <TrackedLink
            className="navigation__link"
            href={`${home}#photography`}
            event={{ name: 'photography_navigate', params: { source: 'navigation' } }}
          >
            {t('photography')}
          </TrackedLink>
        </li>
        <li>{contact}</li>
      </ul>
    </nav>
  );
}
