import type { Document } from '@contentful/rich-text-types';
import { z } from 'zod';

/**
 * Domain model. Components consume these types only; GraphQL types never leave
 * src/lib/contentful. Mappers and the snapshot both parse through these schemas.
 */

export const LAYOUT_VARIANTS = [
  'wide-start',
  'narrow-end',
  'narrow-offset',
  'wide-end-drop',
  'medium-start',
  'slim-center',
  'slim-end',
] as const;
export const LayoutVariantSchema = z.enum(LAYOUT_VARIANTS);
export type LayoutVariant = z.infer<typeof LayoutVariantSchema>;

export const ORIENTATIONS = ['landscape', 'portrait', 'square'] as const;
export const OrientationSchema = z.enum(ORIENTATIONS);
export type Orientation = z.infer<typeof OrientationSchema>;

export const LICENSES = ['unsplash', 'all-rights-reserved'] as const;
export const LicenseSchema = z.enum(LICENSES);
export type License = z.infer<typeof LicenseSchema>;

export const SOCIAL_PLATFORMS = ['github', 'instagram', 'unsplash', 'linkedin'] as const;
export const SocialPlatformSchema = z.enum(SOCIAL_PLATFORMS);
export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;

export const LEGAL_KINDS = ['privacy', 'cookie'] as const;
export const LegalKindSchema = z.enum(LEGAL_KINDS);
export type LegalKind = z.infer<typeof LegalKindSchema>;

const httpsUrl = z.string().regex(/^https:\/\//, 'must be an https:// URL');
/** Absolute https URL or a root-relative public path. */
const assetUrl = z.string().regex(/^(https:\/\/|\/(?!\/))/, 'must be https:// or root-relative');
const nonEmpty = z.string().trim().min(1);

export const ImageAssetSchema = z.object({
  url: assetUrl,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  contentType: z.string().regex(/^image\//),
});
export type ImageAsset = z.infer<typeof ImageAssetSchema>;

export const RichTextDocumentSchema = z.custom<Document>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    'nodeType' in value &&
    value.nodeType === 'document' &&
    'content' in value &&
    Array.isArray(value.content),
  { message: 'must be a Contentful rich text document' },
);
export type RichTextDocument = z.infer<typeof RichTextDocumentSchema>;

export const SocialLinkSchema = z.object({
  id: nonEmpty,
  platform: SocialPlatformSchema,
  label: nonEmpty,
  url: httpsUrl,
});
export type SocialLink = z.infer<typeof SocialLinkSchema>;

export const SeoSchema = z.object({
  title: nonEmpty.max(70),
  description: nonEmpty.max(160),
  ogImage: ImageAssetSchema.optional(),
  noIndex: z.boolean(),
});
export type Seo = z.infer<typeof SeoSchema>;

export const FocalPointSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});
export type FocalPoint = z.infer<typeof FocalPointSchema>;

export const PhotographSchema = z.object({
  id: nonEmpty,
  title: nonEmpty,
  altText: nonEmpty.max(250),
  description: nonEmpty.optional(),
  location: nonEmpty.optional(),
  year: z.number().int().min(1900).max(2100).optional(),
  image: ImageAssetSchema,
  orientation: OrientationSchema,
  layoutVariant: LayoutVariantSchema,
  crop: z.boolean(),
  focalPoint: FocalPointSchema.optional(),
  externalUrl: httpsUrl.optional(),
  license: LicenseSchema,
});
export type Photograph = z.infer<typeof PhotographSchema>;

export const ProfessionalDetailSchema = z.object({
  id: nonEmpty,
  label: nonEmpty,
  values: z.array(nonEmpty).min(1).max(20),
  /** When set, the joined values render as one external link. */
  url: httpsUrl.optional(),
});
export type ProfessionalDetail = z.infer<typeof ProfessionalDetailSchema>;

export const HeroSectionSchema = z.object({
  location: nonEmpty,
  coordinates: nonEmpty,
  heading: RichTextDocumentSchema,
  bio: nonEmpty,
  resumeLabel: nonEmpty,
  photographyLinkLabel: nonEmpty,
  featuredPhotograph: PhotographSchema,
});
export type HeroSection = z.infer<typeof HeroSectionSchema>;

export const EngineeringSectionSchema = z.object({
  heading: nonEmpty,
  intro: RichTextDocumentSchema,
  details: z.array(ProfessionalDetailSchema).min(1).max(12),
});
export type EngineeringSection = z.infer<typeof EngineeringSectionSchema>;

export const PhotographySectionSchema = z.object({
  heading: nonEmpty,
  intro: RichTextDocumentSchema,
  links: z.array(SocialLinkSchema).max(4),
  photographs: z.array(PhotographSchema).min(1).max(24),
});
export type PhotographySection = z.infer<typeof PhotographySectionSchema>;

export const ContactSectionSchema = z.object({
  heading: RichTextDocumentSchema,
  body: nonEmpty,
  drawerIntro: nonEmpty,
  successBody: nonEmpty,
});
export type ContactSection = z.infer<typeof ContactSectionSchema>;

export const ResumeSchema = z.object({
  url: assetUrl,
  fileName: nonEmpty,
});
export type Resume = z.infer<typeof ResumeSchema>;

export const SiteSettingsSchema = z.object({
  ownerName: nonEmpty,
  jobTitle: nonEmpty,
  resume: ResumeSchema,
  socialLinks: z.array(SocialLinkSchema).min(1).max(10),
  defaultSeo: SeoSchema,
});
export type SiteSettings = z.infer<typeof SiteSettingsSchema>;

export const HomePageSchema = z.object({
  seo: SeoSchema,
  hero: HeroSectionSchema,
  engineering: EngineeringSectionSchema,
  photography: PhotographySectionSchema,
  contact: ContactSectionSchema,
});
export type HomePage = z.infer<typeof HomePageSchema>;

export const LegalPageSchema = z.object({
  kind: LegalKindSchema,
  title: nonEmpty,
  body: RichTextDocumentSchema,
  /**
   * Calendar dates (YYYY-MM-DD). Mappers keep only the first 10 characters of Contentful's
   * ISO timestamp; format with timeZone 'UTC' so the day never shifts.
   */
  effectiveDate: z.iso.date(),
  revisedDate: z.iso.date(),
  seo: SeoSchema,
});
export type LegalPage = z.infer<typeof LegalPageSchema>;

/** Everything the layout and home page need. Legal pages are fetched and fall back separately. */
export const SiteContentSchema = z.object({
  settings: SiteSettingsSchema,
  home: HomePageSchema,
});
export type SiteContent = z.infer<typeof SiteContentSchema>;

/** Shape of `src/content/snapshot/site.<locale>.json`: site content plus both legal pages. */
export const ContentSnapshotSchema = SiteContentSchema.extend({
  legal: z.object({
    privacy: LegalPageSchema.extend({ kind: z.literal('privacy') }),
    cookie: LegalPageSchema.extend({ kind: z.literal('cookie') }),
  }),
});
export type ContentSnapshot = z.infer<typeof ContentSnapshotSchema>;
