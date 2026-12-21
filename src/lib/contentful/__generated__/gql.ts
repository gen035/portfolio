/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  fragment ImageAssetFields on Asset {\n    url\n    width\n    height\n    contentType\n  }\n": typeof types.ImageAssetFieldsFragmentDoc,
    "\n  fragment SeoFields on Seo {\n    title\n    description\n    noIndex\n    ogImage {\n      ...ImageAssetFields\n    }\n  }\n": typeof types.SeoFieldsFragmentDoc,
    "\n  fragment SocialLinkFields on SocialLink {\n    sys {\n      id\n    }\n    platform\n    label\n    url\n  }\n": typeof types.SocialLinkFieldsFragmentDoc,
    "\n  fragment PhotographFields on Photograph {\n    sys {\n      id\n    }\n    title\n    altText\n    description\n    location\n    year\n    layoutVariant\n    crop\n    focalPoint\n    externalUrl\n    license\n    image {\n      ...ImageAssetFields\n      # Photos are language-neutral: the default-locale file is used when this locale has none.\n      defaultUrl: url(locale: $defaultLocale)\n      defaultWidth: width(locale: $defaultLocale)\n      defaultHeight: height(locale: $defaultLocale)\n      defaultContentType: contentType(locale: $defaultLocale)\n    }\n  }\n": typeof types.PhotographFieldsFragmentDoc,
    "\n  query LegalPages($locale: String!, $preview: Boolean!) {\n    legalPageCollection(limit: 2, locale: $locale, preview: $preview) {\n      items {\n        kind\n        title\n        body {\n          json\n        }\n        effectiveDate\n        revisedDate\n        seo {\n          ...SeoFields\n        }\n      }\n    }\n  }\n": typeof types.LegalPagesDocument,
    "\n  query Messages($locale: String!, $preview: Boolean!) {\n    translations(id: \"translations\", locale: $locale, preview: $preview) {\n      messages\n    }\n  }\n": typeof types.MessagesDocument,
    "\n  query Site($locale: String!, $defaultLocale: String!, $preview: Boolean!) {\n    siteSettings(id: \"siteSettings\", locale: $locale, preview: $preview) {\n      ownerName\n      jobTitle\n      resume {\n        url\n        fileName\n      }\n      socialLinksCollection(limit: 10) {\n        items {\n          ...SocialLinkFields\n        }\n      }\n      defaultSeo {\n        ...SeoFields\n      }\n    }\n    homePage(id: \"homePage\", locale: $locale, preview: $preview) {\n      seo {\n        ...SeoFields\n      }\n      hero {\n        location\n        coordinates\n        heading {\n          json\n        }\n        bio\n        resumeLabel\n        photographyLinkLabel\n        featuredPhotograph {\n          ...PhotographFields\n        }\n      }\n      engineering {\n        heading\n        intro {\n          json\n        }\n        detailsCollection(limit: 12) {\n          items {\n            sys {\n              id\n            }\n            label\n            values\n            url\n          }\n        }\n      }\n      photography {\n        heading\n        intro {\n          json\n        }\n        linksCollection(limit: 4) {\n          items {\n            ...SocialLinkFields\n          }\n        }\n        photographsCollection(limit: 24) {\n          items {\n            ...PhotographFields\n          }\n        }\n      }\n      contact {\n        heading {\n          json\n        }\n        body\n        drawerIntro\n        successBody\n      }\n    }\n  }\n": typeof types.SiteDocument,
};
const documents: Documents = {
    "\n  fragment ImageAssetFields on Asset {\n    url\n    width\n    height\n    contentType\n  }\n": types.ImageAssetFieldsFragmentDoc,
    "\n  fragment SeoFields on Seo {\n    title\n    description\n    noIndex\n    ogImage {\n      ...ImageAssetFields\n    }\n  }\n": types.SeoFieldsFragmentDoc,
    "\n  fragment SocialLinkFields on SocialLink {\n    sys {\n      id\n    }\n    platform\n    label\n    url\n  }\n": types.SocialLinkFieldsFragmentDoc,
    "\n  fragment PhotographFields on Photograph {\n    sys {\n      id\n    }\n    title\n    altText\n    description\n    location\n    year\n    layoutVariant\n    crop\n    focalPoint\n    externalUrl\n    license\n    image {\n      ...ImageAssetFields\n      # Photos are language-neutral: the default-locale file is used when this locale has none.\n      defaultUrl: url(locale: $defaultLocale)\n      defaultWidth: width(locale: $defaultLocale)\n      defaultHeight: height(locale: $defaultLocale)\n      defaultContentType: contentType(locale: $defaultLocale)\n    }\n  }\n": types.PhotographFieldsFragmentDoc,
    "\n  query LegalPages($locale: String!, $preview: Boolean!) {\n    legalPageCollection(limit: 2, locale: $locale, preview: $preview) {\n      items {\n        kind\n        title\n        body {\n          json\n        }\n        effectiveDate\n        revisedDate\n        seo {\n          ...SeoFields\n        }\n      }\n    }\n  }\n": types.LegalPagesDocument,
    "\n  query Messages($locale: String!, $preview: Boolean!) {\n    translations(id: \"translations\", locale: $locale, preview: $preview) {\n      messages\n    }\n  }\n": types.MessagesDocument,
    "\n  query Site($locale: String!, $defaultLocale: String!, $preview: Boolean!) {\n    siteSettings(id: \"siteSettings\", locale: $locale, preview: $preview) {\n      ownerName\n      jobTitle\n      resume {\n        url\n        fileName\n      }\n      socialLinksCollection(limit: 10) {\n        items {\n          ...SocialLinkFields\n        }\n      }\n      defaultSeo {\n        ...SeoFields\n      }\n    }\n    homePage(id: \"homePage\", locale: $locale, preview: $preview) {\n      seo {\n        ...SeoFields\n      }\n      hero {\n        location\n        coordinates\n        heading {\n          json\n        }\n        bio\n        resumeLabel\n        photographyLinkLabel\n        featuredPhotograph {\n          ...PhotographFields\n        }\n      }\n      engineering {\n        heading\n        intro {\n          json\n        }\n        detailsCollection(limit: 12) {\n          items {\n            sys {\n              id\n            }\n            label\n            values\n            url\n          }\n        }\n      }\n      photography {\n        heading\n        intro {\n          json\n        }\n        linksCollection(limit: 4) {\n          items {\n            ...SocialLinkFields\n          }\n        }\n        photographsCollection(limit: 24) {\n          items {\n            ...PhotographFields\n          }\n        }\n      }\n      contact {\n        heading {\n          json\n        }\n        body\n        drawerIntro\n        successBody\n      }\n    }\n  }\n": types.SiteDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment ImageAssetFields on Asset {\n    url\n    width\n    height\n    contentType\n  }\n"): typeof import('./graphql').ImageAssetFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SeoFields on Seo {\n    title\n    description\n    noIndex\n    ogImage {\n      ...ImageAssetFields\n    }\n  }\n"): typeof import('./graphql').SeoFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment SocialLinkFields on SocialLink {\n    sys {\n      id\n    }\n    platform\n    label\n    url\n  }\n"): typeof import('./graphql').SocialLinkFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  fragment PhotographFields on Photograph {\n    sys {\n      id\n    }\n    title\n    altText\n    description\n    location\n    year\n    layoutVariant\n    crop\n    focalPoint\n    externalUrl\n    license\n    image {\n      ...ImageAssetFields\n      # Photos are language-neutral: the default-locale file is used when this locale has none.\n      defaultUrl: url(locale: $defaultLocale)\n      defaultWidth: width(locale: $defaultLocale)\n      defaultHeight: height(locale: $defaultLocale)\n      defaultContentType: contentType(locale: $defaultLocale)\n    }\n  }\n"): typeof import('./graphql').PhotographFieldsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query LegalPages($locale: String!, $preview: Boolean!) {\n    legalPageCollection(limit: 2, locale: $locale, preview: $preview) {\n      items {\n        kind\n        title\n        body {\n          json\n        }\n        effectiveDate\n        revisedDate\n        seo {\n          ...SeoFields\n        }\n      }\n    }\n  }\n"): typeof import('./graphql').LegalPagesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Messages($locale: String!, $preview: Boolean!) {\n    translations(id: \"translations\", locale: $locale, preview: $preview) {\n      messages\n    }\n  }\n"): typeof import('./graphql').MessagesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n  query Site($locale: String!, $defaultLocale: String!, $preview: Boolean!) {\n    siteSettings(id: \"siteSettings\", locale: $locale, preview: $preview) {\n      ownerName\n      jobTitle\n      resume {\n        url\n        fileName\n      }\n      socialLinksCollection(limit: 10) {\n        items {\n          ...SocialLinkFields\n        }\n      }\n      defaultSeo {\n        ...SeoFields\n      }\n    }\n    homePage(id: \"homePage\", locale: $locale, preview: $preview) {\n      seo {\n        ...SeoFields\n      }\n      hero {\n        location\n        coordinates\n        heading {\n          json\n        }\n        bio\n        resumeLabel\n        photographyLinkLabel\n        featuredPhotograph {\n          ...PhotographFields\n        }\n      }\n      engineering {\n        heading\n        intro {\n          json\n        }\n        detailsCollection(limit: 12) {\n          items {\n            sys {\n              id\n            }\n            label\n            values\n            url\n          }\n        }\n      }\n      photography {\n        heading\n        intro {\n          json\n        }\n        linksCollection(limit: 4) {\n          items {\n            ...SocialLinkFields\n          }\n        }\n        photographsCollection(limit: 24) {\n          items {\n            ...PhotographFields\n          }\n        }\n      }\n      contact {\n        heading {\n          json\n        }\n        body\n        drawerIntro\n        successBody\n      }\n    }\n  }\n"): typeof import('./graphql').SiteDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
