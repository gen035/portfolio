import { graphql } from '../__generated__';

/**
 * Site settings + home page with every section. Locale and preview are inherited by links;
 * `$defaultLocale` (the space default) supplies photo files missing in `$locale`.
 */
export const SiteQuery = graphql(`
  query Site($locale: String!, $defaultLocale: String!, $preview: Boolean!) {
    siteSettings(id: "siteSettings", locale: $locale, preview: $preview) {
      ownerName
      jobTitle
      resume {
        url
        fileName
      }
      socialLinksCollection(limit: 10) {
        items {
          ...SocialLinkFields
        }
      }
      defaultSeo {
        ...SeoFields
      }
    }
    homePage(id: "homePage", locale: $locale, preview: $preview) {
      seo {
        ...SeoFields
      }
      hero {
        location
        coordinates
        heading {
          json
        }
        bio
        resumeLabel
        photographyLinkLabel
        featuredPhotograph {
          ...PhotographFields
        }
      }
      engineering {
        heading
        intro {
          json
        }
        detailsCollection(limit: 12) {
          items {
            sys {
              id
            }
            label
            values
            url
          }
        }
      }
      photography {
        heading
        intro {
          json
        }
        linksCollection(limit: 4) {
          items {
            ...SocialLinkFields
          }
        }
        photographsCollection(limit: 24) {
          items {
            ...PhotographFields
          }
        }
      }
      contact {
        heading {
          json
        }
        body
        drawerIntro
        successBody
      }
    }
  }
`);
