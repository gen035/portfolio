import { graphql } from '../__generated__';

export const MessagesQuery = graphql(`
  query Messages($locale: String!, $preview: Boolean!) {
    translations(id: "translations", locale: $locale, preview: $preview) {
      messages
    }
  }
`);
