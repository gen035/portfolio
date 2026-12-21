import { BLOCKS, INLINES, MARKS, type Document } from '@contentful/rich-text-types';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import siteEn from '@/content/snapshot/site.en.json';
import { SiteContentSchema } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { RichText } from './RichText';
import { SocialLinks } from './SocialLinks';

const content = SiteContentSchema.parse(siteEn);

const text = (value: string, marks: MARKS[] = []) => ({
  nodeType: 'text' as const,
  value,
  marks: marks.map((type) => ({ type })),
  data: {},
});

const doc = (...content: Document['content']): Document => ({
  nodeType: BLOCKS.DOCUMENT,
  data: {},
  content,
});

describe('RichText', () => {
  it('inline renders emphasis inside the caller heading without a paragraph', () => {
    renderWithIntl(
      <h1>
        <RichText document={content.home.hero.heading} variant="inline" />
      </h1>,
    );
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.querySelector('p')).toBeNull();
    expect(heading.querySelector('em.rich-text__em')).toHaveTextContent('photograph');
  });

  it('prose renders headings, header cells with scope and external links in a new tab', () => {
    const document = doc(
      { nodeType: BLOCKS.HEADING_2, data: {}, content: [text('Who we are')] },
      {
        nodeType: BLOCKS.PARAGRAPH,
        data: {},
        content: [
          text('See '),
          {
            nodeType: INLINES.HYPERLINK,
            data: { uri: 'https://policies.google.com/privacy' },
            content: [text('Google')],
          },
          text(' and '),
          {
            nodeType: INLINES.HYPERLINK,
            data: { uri: '/en/cookie-policy' },
            content: [text('cookies')],
          },
        ],
      },
      {
        nodeType: BLOCKS.TABLE,
        data: {},
        content: [
          {
            nodeType: BLOCKS.TABLE_ROW,
            data: {},
            content: [
              {
                nodeType: BLOCKS.TABLE_HEADER_CELL,
                data: {},
                content: [{ nodeType: BLOCKS.PARAGRAPH, data: {}, content: [text('Name')] }],
              },
            ],
          },
        ],
      },
    );
    renderWithIntl(<RichText document={document} variant="prose" />);

    expect(screen.getByRole('heading', { level: 2, name: 'Who we are' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('scope', 'col');
    const external = screen.getByRole('link', { name: /^Google/ });
    expect(external).toHaveTextContent(/^Google \(opens in a new tab\)$/);
    expect(external).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'cookies' })).not.toHaveAttribute('target');
  });
});

describe('RichText safety and structure', () => {
  it('renders unsafe link schemes as plain text', () => {
    const document = doc({
      nodeType: BLOCKS.PARAGRAPH,
      data: {},
      content: [
        {
          nodeType: INLINES.HYPERLINK,
          data: { uri: 'javascript:alert(1)' },
          content: [text('click')],
        },
      ],
    });
    renderWithIntl(<RichText document={document} variant="prose" />);
    expect(screen.getByText('click').closest('a')).toBeNull();
  });

  it('separates inline paragraphs with a space', () => {
    const document = doc(
      { nodeType: BLOCKS.PARAGRAPH, data: {}, content: [text('First.')] },
      { nodeType: BLOCKS.PARAGRAPH, data: {}, content: [text('Second.')] },
    );
    renderWithIntl(
      <p data-testid="lede">
        <RichText document={document} variant="inline" />
      </p>,
    );
    expect(screen.getByTestId('lede')).toHaveTextContent('First. Second.');
  });

  it('puts a leading header-cell row in thead', () => {
    const cell = (nodeType: BLOCKS.TABLE_CELL | BLOCKS.TABLE_HEADER_CELL, value: string) => ({
      nodeType,
      data: {},
      content: [{ nodeType: BLOCKS.PARAGRAPH, data: {}, content: [text(value)] }],
    });
    const document = doc({
      nodeType: BLOCKS.TABLE,
      data: {},
      content: [
        { nodeType: BLOCKS.TABLE_ROW, data: {}, content: [cell(BLOCKS.TABLE_HEADER_CELL, 'Name')] },
        { nodeType: BLOCKS.TABLE_ROW, data: {}, content: [cell(BLOCKS.TABLE_CELL, '_ga')] },
      ],
    });
    const { container } = renderWithIntl(<RichText document={document} variant="prose" />);
    expect(container.querySelector('thead')).toHaveTextContent('Name');
    expect(container.querySelector('tbody')).toHaveTextContent('_ga');
  });
});

describe('SocialLinks', () => {
  it('renders one external link per profile in content order', () => {
    renderWithIntl(<SocialLinks links={content.settings.socialLinks} placement="footer" />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      content.settings.socialLinks.map((link) => link.url),
    );
    expect(links[0]).toHaveTextContent(/^GitHub \(opens in a new tab\)$/);
  });
});
