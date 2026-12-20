import { documentToReactComponents, type Options } from '@contentful/rich-text-react-renderer';
import { BLOCKS, INLINES, MARKS } from '@contentful/rich-text-types';
import type { ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import type { RichTextDocument } from '@/types/content';
import { TrackedLink } from './TrackedLink';
import './RichText.scss';

export type RichTextVariant = 'inline' | 'prose';

/** Root-relative, same-page or same-site links stay in the tab; everything else opens a new one. */
function isExternal(uri: string): boolean {
  return /^https?:\/\//.test(uri) && !uri.startsWith(siteConfig.url);
}

const marks: Options['renderMark'] = {
  [MARKS.ITALIC]: (text) => <em className="rich-text__em">{text}</em>,
  [MARKS.BOLD]: (text) => <strong>{text}</strong>,
};

const hyperlink: Options['renderNode'] = {
  [INLINES.HYPERLINK]: (node, children) => {
    const uri = typeof node.data.uri === 'string' ? node.data.uri : '';
    return (
      <TrackedLink href={uri} external={isExternal(uri)} className="rich-text__link">
        {children}
      </TrackedLink>
    );
  },
};

const inlineOptions: Options = {
  renderMark: marks,
  renderNode: {
    ...hyperlink,
    // Inline content lives inside a heading or paragraph the caller owns: no extra block element.
    [BLOCKS.PARAGRAPH]: (_node, children) => children,
  },
};

const proseOptions: Options = {
  renderMark: marks,
  renderNode: {
    ...hyperlink,
    [BLOCKS.HEADING_2]: (_node, children) => <h2 className="rich-text__h2">{children}</h2>,
    [BLOCKS.HEADING_3]: (_node, children) => <h3 className="rich-text__h3">{children}</h3>,
    [BLOCKS.HEADING_4]: (_node, children) => <h4 className="rich-text__h4">{children}</h4>,
    [BLOCKS.TABLE]: (_node, children) => (
      // Scrollable on small screens: focusable so keyboard users can scroll it.
      <div className="rich-text__table-wrap" tabIndex={0}>
        <table className="rich-text__table">
          <tbody>{children}</tbody>
        </table>
      </div>
    ),
    [BLOCKS.TABLE_HEADER_CELL]: (_node, children) => <th scope="col">{children}</th>,
    [BLOCKS.HR]: () => <hr className="rich-text__rule" />,
  },
};

/**
 * Contentful rich text. `inline` renders paragraph children only (headings, ledes); `prose`
 * renders full documents (legal pages). Never uses dangerouslySetInnerHTML.
 */
export function RichText({
  document,
  variant,
  className,
}: {
  document: RichTextDocument;
  variant: RichTextVariant;
  className?: string;
}): ReactNode {
  if (variant === 'inline') return documentToReactComponents(document, inlineOptions);
  return (
    <div className={['rich-text', 'rich-text--prose', className].filter(Boolean).join(' ')}>
      {documentToReactComponents(document, proseOptions)}
    </div>
  );
}
