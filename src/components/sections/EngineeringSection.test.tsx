import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import siteEn from '@/content/snapshot/site.en.json';
import { SiteContentSchema } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { DetailList } from './DetailList';
import { EngineeringSection } from './EngineeringSection';

const content = SiteContentSchema.parse(siteEn);

describe('DetailList', () => {
  it('renders one value as text, several as a list and a url as one external link', () => {
    renderWithIntl(
      <DetailList
        details={[
          { id: 'a', label: 'Based in', values: ['Montréal, Canada'] },
          { id: 'b', label: 'Stack', values: ['JavaScript', 'React', 'Vue', 'Agentic workflows'] },
          {
            id: 'c',
            label: 'Code',
            values: ['github.com/gen035'],
            url: 'https://github.com/gen035',
          },
        ]}
      />,
    );
    const [based, stack, code] = screen.getAllByRole('definition');
    expect(based).toHaveTextContent('Montréal, Canada');
    expect(within(based as HTMLElement).queryByRole('list')).toBeNull();
    expect(within(stack as HTMLElement).getAllByRole('listitem')).toHaveLength(4);
    const github = within(code as HTMLElement).getByRole('link', { name: /^github\.com\/gen035/ });
    expect(github).toHaveTextContent(/^github\.com\/gen035 \(opens in a new tab\)$/);
    expect(github).toHaveAttribute('href', 'https://github.com/gen035');
  });
});

describe('EngineeringSection', () => {
  it('is a numbered, labelled region with every CMS detail in order', () => {
    renderWithIntl(<EngineeringSection index={1} engineering={content.home.engineering} />);
    const region = screen.getByRole('region', { name: content.home.engineering.heading });
    expect(region).toHaveAttribute('id', 'engineering');
    expect(
      within(region)
        .getAllByRole('term')
        .map((term) => term.textContent),
    ).toEqual(content.home.engineering.details.map((detail) => detail.label));
  });
});
