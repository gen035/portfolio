// @ts-check
/**
 * 0001 — Initial content model (ROADMAP §4). Never edit once applied; add 0002-*.cjs instead.
 * Space locales: en-US (default, holds the Canadian English copy) and fr-CA (no fallback), so
 * `defaultValue` is keyed by en-US. Keep in sync with `siteConfig.contentfulLocales`.
 *
 * Rich text: paragraph, text, list-item and table rows/cells are always allowed by Contentful;
 * `enabledNodeTypes` lists the additional block/inline nodes.
 *
 * @type {import('contentful-migration').MigrationFunction}
 */
module.exports = function contentModel(migration) {
  const LAYOUT_VARIANTS = [
    'wide-start',
    'narrow-end',
    'narrow-offset',
    'wide-end-drop',
    'medium-start',
    'slim-center',
    'slim-end',
  ];
  const HTTPS = { regexp: { pattern: '^https://' }, message: 'Must start with https://' };

  /** @param {string} id @param {string} name @param {string} description */
  const contentType = (id, name, description) => {
    const type = migration
      .createContentType(id, { name, description })
      .displayField('internalName');
    type
      .createField('internalName')
      .name('Internal name')
      .type('Symbol')
      .required(true)
      .localized(false);
    return type;
  };

  /** @param {string[]} contentTypes */
  const entryLink = (contentTypes) => ({
    type: 'Link',
    linkType: 'Entry',
    validations: [{ linkContentType: contentTypes }],
  });

  /** @param {string[]} nodeTypes @param {string[]} marks */
  const richText = (nodeTypes, marks) => [
    { enabledNodeTypes: nodeTypes, message: 'This block type is not supported here.' },
    { enabledMarks: marks, message: 'This formatting is not supported here.' },
  ];

  // socialLink ------------------------------------------------------------------------------
  const socialLink = contentType('socialLink', 'Social link', 'External profile link.');
  socialLink
    .createField('platform')
    .name('Platform')
    .type('Symbol')
    .required(true)
    .validations([{ in: ['github', 'instagram', 'unsplash', 'linkedin'] }]);
  socialLink.createField('label').name('Label').type('Symbol').required(true);
  socialLink.createField('url').name('URL').type('Symbol').required(true).validations([HTTPS]);

  // seo -------------------------------------------------------------------------------------
  const seo = contentType('seo', 'SEO', 'Page title, description and social card.');
  seo
    .createField('title')
    .name('Title')
    .type('Symbol')
    .localized(true)
    .required(true)
    .validations([{ size: { max: 70 } }]);
  seo
    .createField('description')
    .name('Description')
    .type('Text')
    .localized(true)
    .required(true)
    .validations([{ size: { max: 160 } }]);
  seo
    .createField('ogImage')
    .name('Social image')
    .type('Link')
    .linkType('Asset')
    .validations([{ linkMimetypeGroup: ['image'] }]);
  seo
    .createField('noIndex')
    .name('Hide from search engines')
    .type('Boolean')
    .defaultValue({ 'en-US': false });

  // siteSettings ----------------------------------------------------------------------------
  const siteSettings = contentType(
    'siteSettings',
    'Site settings',
    'Singleton (entry id siteSettings): owner, résumé, social links and default SEO.',
  );
  siteSettings.createField('ownerName').name('Owner name').type('Symbol').required(true);
  siteSettings
    .createField('jobTitle')
    .name('Job title')
    .type('Symbol')
    .localized(true)
    .required(true);
  siteSettings
    .createField('resume')
    .name('Résumé')
    .type('Link')
    .linkType('Asset')
    .localized(true)
    .required(true)
    .validations([{ linkMimetypeGroup: ['pdfdocument'] }]);
  siteSettings
    .createField('socialLinks')
    .name('Social links')
    .type('Array')
    .required(true)
    .validations([{ size: { min: 1, max: 10 } }])
    .items(entryLink(['socialLink']));
  siteSettings
    .createField('defaultSeo')
    .name('Default SEO')
    .type('Link')
    .linkType('Entry')
    .required(true)
    .validations([{ linkContentType: ['seo'] }]);

  // photograph ------------------------------------------------------------------------------
  const photograph = contentType('photograph', 'Photograph', 'One photograph and its caption.');
  photograph.createField('title').name('Title').type('Symbol').localized(true).required(true);
  photograph
    .createField('altText')
    .name('Alternative text')
    .type('Symbol')
    .localized(true)
    .required(true)
    .validations([{ size: { max: 250 } }]);
  photograph.createField('description').name('Description').type('Text').localized(true);
  photograph
    .createField('image')
    .name('Image')
    .type('Link')
    .linkType('Asset')
    .required(true)
    .validations([{ linkMimetypeGroup: ['image'] }]);
  photograph.createField('location').name('Location').type('Symbol').localized(true);
  photograph
    .createField('year')
    .name('Year')
    .type('Integer')
    .validations([{ range: { min: 1900, max: 2100 } }]);
  photograph
    .createField('layoutVariant')
    .name('Layout variant')
    .type('Symbol')
    .required(true)
    .validations([{ in: LAYOUT_VARIANTS }])
    .defaultValue({ 'en-US': 'wide-start' });
  photograph
    .createField('crop')
    .name('Crop to layout ratio')
    .type('Boolean')
    .defaultValue({ 'en-US': false });
  photograph.createField('focalPoint').name('Focal point ({"x":0–1,"y":0–1})').type('Object');
  photograph.createField('externalUrl').name('External URL').type('Symbol').validations([HTTPS]);
  photograph
    .createField('license')
    .name('License')
    .type('Symbol')
    .required(true)
    .validations([{ in: ['unsplash', 'all-rights-reserved'] }])
    .defaultValue({ 'en-US': 'unsplash' });

  // heroSection -----------------------------------------------------------------------------
  const hero = contentType(
    'heroSection',
    'Hero section',
    'Introduction at the top of the home page.',
  );
  hero.createField('location').name('Location').type('Symbol').localized(true).required(true);
  hero.createField('coordinates').name('Coordinates').type('Symbol').required(true);
  hero
    .createField('heading')
    .name('Heading')
    .type('RichText')
    .localized(true)
    .required(true)
    .validations(richText([], ['italic']));
  hero.createField('bio').name('Bio').type('Text').localized(true).required(true);
  hero
    .createField('resumeLabel')
    .name('Résumé link label')
    .type('Symbol')
    .localized(true)
    .required(true);
  hero
    .createField('photographyLinkLabel')
    .name('Photography link label')
    .type('Symbol')
    .localized(true)
    .required(true);
  hero
    .createField('featuredPhotograph')
    .name('Featured photograph')
    .type('Link')
    .linkType('Entry')
    .required(true)
    .validations([{ linkContentType: ['photograph'] }]);

  // professionalDetail ----------------------------------------------------------------------
  const detail = contentType(
    'professionalDetail',
    'Professional detail',
    'One row of the engineering detail list.',
  );
  detail.createField('label').name('Label').type('Symbol').localized(true).required(true);
  detail
    .createField('values')
    .name('Values')
    .type('Array')
    .localized(true)
    .required(true)
    .validations([{ size: { min: 1, max: 20 } }])
    .items({ type: 'Symbol' });
  detail
    .createField('url')
    .name('URL (renders the values as one external link)')
    .type('Symbol')
    .validations([HTTPS]);

  // engineeringSection ----------------------------------------------------------------------
  const engineering = contentType(
    'engineeringSection',
    'Engineering section',
    'Section 01: introduction and professional details.',
  );
  engineering.createField('heading').name('Heading').type('Symbol').localized(true).required(true);
  engineering
    .createField('intro')
    .name('Introduction')
    .type('RichText')
    .localized(true)
    .required(true)
    .validations(richText(['hyperlink'], ['italic', 'bold']));
  engineering
    .createField('details')
    .name('Details')
    .type('Array')
    .required(true)
    .validations([{ size: { min: 1, max: 12 } }])
    .items(entryLink(['professionalDetail']));

  // photographySection ----------------------------------------------------------------------
  const photography = contentType(
    'photographySection',
    'Photography section',
    'Section 02: introduction, links and gallery (display order = reference order).',
  );
  photography.createField('heading').name('Heading').type('Symbol').localized(true).required(true);
  photography
    .createField('intro')
    .name('Introduction')
    .type('RichText')
    .localized(true)
    .required(true)
    .validations(richText(['hyperlink'], ['italic']));
  photography
    .createField('links')
    .name('Links')
    .type('Array')
    .validations([{ size: { min: 0, max: 4 } }])
    .items(entryLink(['socialLink']));
  photography
    .createField('photographs')
    .name('Photographs')
    .type('Array')
    .required(true)
    .validations([{ size: { min: 1, max: 24 } }])
    .items(entryLink(['photograph']));

  // contactSection --------------------------------------------------------------------------
  const contact = contentType(
    'contactSection',
    'Contact section',
    'Section 03 and contact drawer.',
  );
  contact
    .createField('heading')
    .name('Heading')
    .type('RichText')
    .localized(true)
    .required(true)
    .validations(richText([], ['italic']));
  contact.createField('body').name('Body').type('Text').localized(true).required(true);
  contact
    .createField('drawerIntro')
    .name('Drawer introduction')
    .type('Text')
    .localized(true)
    .required(true);
  contact
    .createField('successBody')
    .name('Success message')
    .type('Text')
    .localized(true)
    .required(true);

  // homePage --------------------------------------------------------------------------------
  const home = contentType('homePage', 'Home page', 'Singleton (entry id homePage).');
  /** @param {string} id @param {string} name @param {string} target */
  const homeLink = (id, name, target) =>
    home
      .createField(id)
      .name(name)
      .type('Link')
      .linkType('Entry')
      .required(true)
      .validations([{ linkContentType: [target] }]);
  homeLink('hero', 'Hero', 'heroSection');
  homeLink('engineering', 'Engineering', 'engineeringSection');
  homeLink('photography', 'Photography', 'photographySection');
  homeLink('contact', 'Contact', 'contactSection');
  homeLink('seo', 'SEO', 'seo');

  // legalPage -------------------------------------------------------------------------------
  const legal = contentType(
    'legalPage',
    'Legal page',
    'Privacy or cookie policy. URLs are fixed in code per kind.',
  );
  legal
    .createField('kind')
    .name('Kind')
    .type('Symbol')
    .required(true)
    .validations([{ in: ['privacy', 'cookie'] }, { unique: true }]);
  legal.createField('title').name('Title').type('Symbol').localized(true).required(true);
  legal
    .createField('body')
    .name('Body')
    .type('RichText')
    .localized(true)
    .required(true)
    .validations(
      richText(
        [
          'heading-2',
          'heading-3',
          'heading-4',
          'unordered-list',
          'ordered-list',
          'hyperlink',
          'hr',
          'table',
        ],
        ['bold', 'italic'],
      ),
    );
  legal.createField('effectiveDate').name('Effective date').type('Date').required(true);
  legal.createField('revisedDate').name('Revised date').type('Date').required(true);
  legal
    .createField('seo')
    .name('SEO')
    .type('Link')
    .linkType('Entry')
    .required(true)
    .validations([{ linkContentType: ['seo'] }]);

  // translations ----------------------------------------------------------------------------
  const translations = contentType(
    'translations',
    'Translations',
    'Singleton (entry id translations): UI message dictionary, same key set in both locales.',
  );
  translations
    .createField('messages')
    .name('Messages')
    .type('Object')
    .localized(true)
    .required(true);

  // migrationVersion ------------------------------------------------------------------------
  const version = contentType(
    'migrationVersion',
    'Migration version',
    'Singleton (entry id migrationVersion) written by npm run cf:migrate. Do not edit.',
  );
  version.createField('version').name('Version').type('Integer').required(true);
};
