import { documentToReactComponents, type Options } from '@contentful/rich-text-react-renderer';
import {
  BLOCKS,
  INLINES,
  MARKS,
  type Document,
  type Paragraph,
  type Text,
} from '@contentful/rich-text-types';
import { Children, type ReactNode } from 'react';
import { siteConfig } from '@/config/site';
import type { RichTextDocument } from '@/types/content';
import { TrackedLink } from './TrackedLink';
import './RichText.scss';

export type RichTextVariant = 'inline' | 'prose';

/** CMS link targets are not validated by Contentful: anything else renders as plain text. */
const SAFE_URI = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;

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
    if (!SAFE_URI.test(uri)) return children;
    return (
      <TrackedLink href={uri} external={isExternal(uri)} className="rich-text__link">
        {children}
      </TrackedLink>
    );
  },
};

/** Inline variant: sibling paragraphs become one run of text separated by a space. */
function joinParagraphs(document: Document): Document {
  const space: Text = { nodeType: 'text', value: ' ', marks: [], data: {} };
  const paragraphs = document.content.filter(
    (node): node is Paragraph => node.nodeType === BLOCKS.PARAGRAPH,
  );
  const joined: Paragraph = {
    nodeType: BLOCKS.PARAGRAPH,
    data: {},
    content: paragraphs.flatMap((paragraph, index) =>
      index > 0 ? [space, ...paragraph.content] : paragraph.content,
    ),
  };
  return { ...document, content: [joined] };
}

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
    [BLOCKS.TABLE]: (node, children) => {
      // A first row made only of header cells is the table head.
      const firstRow = node.content[0];
      const hasHead =
        firstRow !== undefined &&
        'content' in firstRow &&
        firstRow.content.length > 0 &&
        firstRow.content.every((cell) => cell.nodeType === BLOCKS.TABLE_HEADER_CELL);
      const [head, ...body] = Children.toArray(children);
      return (
        // Scrollable on small screens: focusable so keyboard users can scroll it.
        <div className="rich-text__table-wrap" tabIndex={0}>
          <table className="rich-text__table">
            {hasHead ? <thead>{head}</thead> : null}
            <tbody>{hasHead ? body : children}</tbody>
          </table>
        </div>
      );
    },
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
  if (variant === 'inline')
    return documentToReactComponents(joinParagraphs(document), inlineOptions);
  return (
    <div className={['rich-text', 'rich-text--prose', className].filter(Boolean).join(' ')}>
      {documentToReactComponents(document, proseOptions)}
    </div>
  );
}
