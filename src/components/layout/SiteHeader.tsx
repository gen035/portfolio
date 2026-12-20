import type { ReactNode } from 'react';
import { Container } from './Container';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNavigation } from './MobileNavigation';
import { Navigation } from './Navigation';
import { SiteLogo } from './SiteLogo';
import './SiteHeader.scss';

/** Sticky translucent header: wordmark, navigation (bar ≥ md, menu below), language toggle. */
export function SiteHeader({ ownerName, contact }: { ownerName: string; contact: ReactNode }) {
  return (
    <header className="site-header">
      <Container className="site-header__inner">
        <SiteLogo ownerName={ownerName} />
        <div className="site-header__actions">
          <div className="site-header__bar">
            <Navigation contact={contact} variant="bar" />
          </div>
          <MobileNavigation>
            <Navigation contact={contact} variant="menu" />
          </MobileNavigation>
          <LanguageSwitcher />
        </div>
      </Container>
    </header>
  );
}
