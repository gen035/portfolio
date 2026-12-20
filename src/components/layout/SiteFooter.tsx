import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { SocialLinks } from '@/components/ui/SocialLinks';
import { Link } from '@/i18n/navigation';
import type { SocialLink } from '@/types/content';
import { Container } from './Container';
import './SiteFooter.scss';

/** Footer: dynamic year, profiles, legal pages and the cookie-preferences control (`children`). */
export function SiteFooter({
  ownerName,
  socialLinks,
  children,
}: {
  ownerName: string;
  socialLinks: readonly SocialLink[];
  /** CookiePreferencesButton, supplied by the layout. */
  children?: ReactNode;
}) {
  const t = useTranslations('footer');
  return (
    <footer className="site-footer">
      <Container className="site-footer__inner meta">
        <p>{t('copyright', { year: String(new Date().getFullYear()), name: ownerName })}</p>
        <nav aria-label={t('elsewhere')}>
          <SocialLinks links={socialLinks} placement="footer" />
        </nav>
        <nav aria-label={t('legal')}>
          <ul className="site-footer__legal">
            <li>
              <Link className="site-footer__link" href="/privacy-policy">
                {t('privacyPolicy')}
              </Link>
            </li>
            <li>
              <Link className="site-footer__link" href="/cookie-policy">
                {t('cookiePolicy')}
              </Link>
            </li>
            {children ? <li>{children}</li> : null}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
