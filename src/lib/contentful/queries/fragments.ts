import { graphql } from '../__generated__';

export const ImageAssetFields = graphql(`
  fragment ImageAssetFields on Asset {
    url
    width
    height
    contentType
  }
`);

export const SeoFields = graphql(`
  fragment SeoFields on Seo {
    title
    description
    noIndex
    ogImage {
      ...ImageAssetFields
    }
  }
`);

export const SocialLinkFields = graphql(`
  fragment SocialLinkFields on SocialLink {
    sys {
      id
    }
    platform
    label
    url
  }
`);

export const PhotographFields = graphql(`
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
      # Photos are language-neutral: the default-locale file is used when this locale has none.
      defaultUrl: url(locale: $defaultLocale)
      defaultWidth: width(locale: $defaultLocale)
      defaultHeight: height(locale: $defaultLocale)
      defaultContentType: contentType(locale: $defaultLocale)
    }
  }
`);
