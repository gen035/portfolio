import { graphql } from '../__generated__';

export const LegalPagesQuery = graphql(`
  query LegalPages($locale: String!, $preview: Boolean!) {
    legalPageCollection(limit: 2, locale: $locale, preview: $preview) {
      items {
        kind
        title
        body {
          json
        }
        effectiveDate
        revisedDate
        seo {
          ...SeoFields
        }
      }
    }
  }
`);
