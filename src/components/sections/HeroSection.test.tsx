import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import siteFr from '@/content/snapshot/site.fr.json';
import { SiteContentSchema } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { HeroSection } from './HeroSection';

const content = SiteContentSchema.parse(siteFr);

describe('HeroSection', () => {
  it('renders the localized h1 emphasis, résumé download and featured photo caption', () => {
    renderWithIntl(<HeroSection hero={content.home.hero} resume={content.settings.resume} />, {
      locale: 'fr',
    });
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.querySelector('em')).toHaveTextContent('photographie');

    const resume = screen.getByRole('link', { name: `${content.home.hero.resumeLabel} (PDF)` });
    expect(resume.getAttribute('href')).toMatch(/\/genevieve_perron-migneron_fr\.pdf$/);
    expect(
      screen.getByRole('link', { name: content.home.hero.photographyLinkLabel }),
    ).toHaveAttribute('href', '#photography');

    const caption = document.querySelector('.hero__photo figcaption');
    expect(caption).toHaveTextContent(content.home.hero.featuredPhotograph.title);
    expect(caption).not.toHaveTextContent('01 —');
  });
});
