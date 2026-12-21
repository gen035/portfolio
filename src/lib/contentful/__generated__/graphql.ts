/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type ImageAssetFieldsFragment = { url: string | null, width: number | null, height: number | null, contentType: string | null };

export type SeoFieldsFragment = { title: string | null, description: string | null, noIndex: boolean | null, ogImage: { url: string | null, width: number | null, height: number | null, contentType: string | null } | null };

export type SocialLinkFieldsFragment = { platform: string | null, label: string | null, url: string | null, sys: { id: string } };

export type PhotographFieldsFragment = { title: string | null, altText: string | null, description: string | null, location: string | null, year: number | null, layoutVariant: string | null, crop: boolean | null, focalPoint: unknown, externalUrl: string | null, license: string | null, sys: { id: string }, image: { url: string | null, width: number | null, height: number | null, contentType: string | null, defaultUrl: string | null, defaultWidth: number | null, defaultHeight: number | null, defaultContentType: string | null } | null };

export type LegalPagesQueryVariables = Exact<{
  locale: string;
  preview: boolean;
}>;


export type LegalPagesQuery = { legalPageCollection: { items: Array<{ kind: string | null, title: string | null, effectiveDate: string | null, revisedDate: string | null, body: { json: unknown } | null, seo: { title: string | null, description: string | null, noIndex: boolean | null, ogImage: { url: string | null, width: number | null, height: number | null, contentType: string | null } | null } | null } | null> } | null };

export type MessagesQueryVariables = Exact<{
  locale: string;
  preview: boolean;
}>;


export type MessagesQuery = { translations: { messages: unknown } | null };

export type SiteQueryVariables = Exact<{
  locale: string;
  defaultLocale: string;
  preview: boolean;
}>;


export type SiteQuery = { siteSettings: { ownerName: string | null, jobTitle: string | null, resume: { url: string | null, fileName: string | null } | null, socialLinksCollection: { items: Array<{ platform: string | null, label: string | null, url: string | null, sys: { id: string } } | null> } | null, defaultSeo: { title: string | null, description: string | null, noIndex: boolean | null, ogImage: { url: string | null, width: number | null, height: number | null, contentType: string | null } | null } | null } | null, homePage: { seo: { title: string | null, description: string | null, noIndex: boolean | null, ogImage: { url: string | null, width: number | null, height: number | null, contentType: string | null } | null } | null, hero: { location: string | null, coordinates: string | null, bio: string | null, resumeLabel: string | null, photographyLinkLabel: string | null, heading: { json: unknown } | null, featuredPhotograph: { title: string | null, altText: string | null, description: string | null, location: string | null, year: number | null, layoutVariant: string | null, crop: boolean | null, focalPoint: unknown, externalUrl: string | null, license: string | null, sys: { id: string }, image: { url: string | null, width: number | null, height: number | null, contentType: string | null, defaultUrl: string | null, defaultWidth: number | null, defaultHeight: number | null, defaultContentType: string | null } | null } | null } | null, engineering: { heading: string | null, intro: { json: unknown } | null, detailsCollection: { items: Array<{ label: string | null, values: Array<string | null> | null, url: string | null, sys: { id: string } } | null> } | null } | null, photography: { heading: string | null, intro: { json: unknown } | null, linksCollection: { items: Array<{ platform: string | null, label: string | null, url: string | null, sys: { id: string } } | null> } | null, photographsCollection: { items: Array<{ title: string | null, altText: string | null, description: string | null, location: string | null, year: number | null, layoutVariant: string | null, crop: boolean | null, focalPoint: unknown, externalUrl: string | null, license: string | null, sys: { id: string }, image: { url: string | null, width: number | null, height: number | null, contentType: string | null, defaultUrl: string | null, defaultWidth: number | null, defaultHeight: number | null, defaultContentType: string | null } | null } | null> } | null } | null, contact: { body: string | null, drawerIntro: string | null, successBody: string | null, heading: { json: unknown } | null } | null } | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const ImageAssetFieldsFragmentDoc = new TypedDocumentString(`
    fragment ImageAssetFields on Asset {
  url
  width
  height
  contentType
}
    `, {"fragmentName":"ImageAssetFields"}) as unknown as TypedDocumentString<ImageAssetFieldsFragment, unknown>;
export const SeoFieldsFragmentDoc = new TypedDocumentString(`
    fragment SeoFields on Seo {
  title
  description
  noIndex
  ogImage {
    ...ImageAssetFields
  }
}
    fragment ImageAssetFields on Asset {
  url
  width
  height
  contentType
}`, {"fragmentName":"SeoFields"}) as unknown as TypedDocumentString<SeoFieldsFragment, unknown>;
export const SocialLinkFieldsFragmentDoc = new TypedDocumentString(`
    fragment SocialLinkFields on SocialLink {
  sys {
    id
  }
  platform
  label
  url
}
    `, {"fragmentName":"SocialLinkFields"}) as unknown as TypedDocumentString<SocialLinkFieldsFragment, unknown>;
export const PhotographFieldsFragmentDoc = new TypedDocumentString(`
    fragment PhotographFields on Photograph {
  sys {
    id
  }
  title
  altText
  description
  location
  year
  layoutVariant
  crop
  focalPoint
  externalUrl
  license
  image {
    ...ImageAssetFields
    defaultUrl: url(locale: $defaultLocale)
    defaultWidth: width(locale: $defaultLocale)
    defaultHeight: height(locale: $defaultLocale)
    defaultContentType: contentType(locale: $defaultLocale)
  }
}
    fragment ImageAssetFields on Asset {
  url
  width
  height
  contentType
}`, {"fragmentName":"PhotographFields"}) as unknown as TypedDocumentString<PhotographFieldsFragment, unknown>;
export const LegalPagesDocument = new TypedDocumentString(`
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
    fragment ImageAssetFields on Asset {
  url
  width
  height
  contentType
}
fragment SeoFields on Seo {
  title
  description
  noIndex
  ogImage {
    ...ImageAssetFields
  }
}`) as unknown as TypedDocumentString<LegalPagesQuery, LegalPagesQueryVariables>;
export const MessagesDocument = new TypedDocumentString(`
    query Messages($locale: String!, $preview: Boolean!) {
  translations(id: "translations", locale: $locale, preview: $preview) {
    messages
  }
}
    `) as unknown as TypedDocumentString<MessagesQuery, MessagesQueryVariables>;
export const SiteDocument = new TypedDocumentString(`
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
    fragment ImageAssetFields on Asset {
  url
  width
  height
  contentType
}
fragment SeoFields on Seo {
  title
  description
  noIndex
  ogImage {
    ...ImageAssetFields
  }
}
fragment SocialLinkFields on SocialLink {
  sys {
    id
  }
  platform
  label
  url
}
fragment PhotographFields on Photograph {
  sys {
    id
  }
  title
  altText
  description
  location
  year
  layoutVariant
  crop
  focalPoint
  externalUrl
  license
  image {
    ...ImageAssetFields
    defaultUrl: url(locale: $defaultLocale)
    defaultWidth: width(locale: $defaultLocale)
    defaultHeight: height(locale: $defaultLocale)
    defaultContentType: contentType(locale: $defaultLocale)
  }
}`) as unknown as TypedDocumentString<SiteQuery, SiteQueryVariables>;