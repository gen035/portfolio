import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContactDialogProvider } from '@/components/forms/ContactDialogProvider';
import siteEn from '@/content/snapshot/site.en.json';
import { SiteContentSchema } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { PhotographySection } from './PhotographySection';

const { photography } = SiteContentSchema.parse(siteEn).home;

describe('PhotographySection', () => {
  it('renders profile links and one gallery trigger per photo', () => {
    renderWithIntl(
      <ContactDialogProvider>
        <PhotographySection index={2} photography={photography} />
      </ContactDialogProvider>,
    );
    const region = screen.getByRole('region', { name: photography.heading });
    expect(region).toHaveAttribute('id', 'photography');
    expect(within(region).getByRole('link', { name: /^Unsplash/ })).toHaveAttribute(
      'href',
      'https://unsplash.com/@gen035',
    );
    expect(within(region).getAllByRole('button', { name: /^Open photo/ })).toHaveLength(
      photography.photographs.length,
    );
  });

  it('omits the link row when the section has no links', () => {
    renderWithIntl(
      <ContactDialogProvider>
        <PhotographySection index={2} photography={{ ...photography, links: [] }} />
      </ContactDialogProvider>,
    );
    expect(document.querySelector('.photography-intro__links')).toBeNull();
  });
});
