// @vitest-environment node
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import messagesEn from '@/content/snapshot/messages.en.json';
import messagesFr from '@/content/snapshot/messages.fr.json';
import siteEn from '@/content/snapshot/site.en.json';
import siteFr from '@/content/snapshot/site.fr.json';
import { ContentSnapshotSchema } from '@/types/content';
import { pendingMigrations } from './migrations';
import { buildSeedEntries } from './seed-entries';
import { photographEntry, pickFeatured, UnsplashPhotoSchema, type UnsplashPhoto } from './unsplash';

const en = ContentSnapshotSchema.parse(siteEn);
const fr = ContentSnapshotSchema.parse(siteFr);

describe('pendingMigrations', () => {
  it('returns newer numbered files in order and ignores other files', () => {
    expect(
      pendingMigrations(['0002-b.cjs', 'README.md', '0001-a.cjs', '0003-c.cjs'], 1).map(
        (m) => m.fileName,
      ),
    ).toEqual(['0002-b.cjs', '0003-c.cjs']);
    expect(pendingMigrations(['0001-a.cjs'], 1)).toEqual([]);
  });

  it('rejects duplicate migration numbers', () => {
    expect(() => pendingMigrations(['0002-a.cjs', '0002-b.cjs'], 0)).toThrow(/Duplicate/);
  });
});

describe('content model migration', () => {
  it('creates every content type with an internalName display field', () => {
    const created: string[] = [];
    const displayFields: string[] = [];
    const field = new Proxy({}, { get: (_t, _k, receiver) => () => receiver });
    const migration = {
      createContentType: (id: string) => {
        created.push(id);
        const type = {
          displayField: (name: string) => (displayFields.push(name), type),
          createField: () => field,
        };
        return type;
      },
    };
    const contentModel: unknown = createRequire(import.meta.url)(
      '../../migrations/0001-content-model.cjs',
    );
    if (typeof contentModel !== 'function') throw new Error('migration must export a function');
    contentModel(migration);
    expect(created.sort()).toEqual(
      [
        'contactSection',
        'engineeringSection',
        'heroSection',
        'homePage',
        'legalPage',
        'migrationVersion',
        'photograph',
        'photographySection',
        'professionalDetail',
        'seo',
        'siteSettings',
        'socialLink',
        'translations',
      ].sort(),
    );
    expect(new Set(displayFields)).toEqual(new Set(['internalName']));
  });
});

describe('buildSeedEntries', () => {
  const entries = buildSeedEntries(en, fr, { en: messagesEn, fr: messagesFr });
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  it('creates every fixed-ID entry once, links before linkers', () => {
    const ids = entries.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['siteSettings', 'homePage', 'translations', 'legal-privacy', 'seo-home']) {
      expect(ids).toContain(id);
    }
    expect(ids.indexOf('social-github')).toBeLessThan(ids.indexOf('siteSettings'));
    expect(ids.indexOf('detail-1')).toBeLessThan(ids.indexOf('engineeringSection'));
  });

  it('localizes text per locale and keeps non-localized fields under en-US only', () => {
    const settings = byId.get('siteSettings')?.fields;
    expect(settings?.jobTitle).toEqual({
      'en-US': en.settings.jobTitle,
      'fr-CA': fr.settings.jobTitle,
    });
    expect(settings?.ownerName).toEqual({ 'en-US': en.settings.ownerName });
    expect(byId.get('detail-4')?.fields.values).toEqual({
      'en-US': en.home.engineering.details[3]?.values,
      'fr-CA': fr.home.engineering.details[3]?.values,
    });
  });

  it('leaves photo links to the import script', () => {
    expect(byId.get('heroSection')?.fields).not.toHaveProperty('featuredPhotograph');
    expect(byId.get('photographySection')?.fields).not.toHaveProperty('photographs');
  });

  it('rejects snapshots whose locales list different details', () => {
    const frShort = {
      ...fr,
      home: {
        ...fr.home,
        engineering: { ...fr.home.engineering, details: fr.home.engineering.details.slice(1) },
      },
    };
    expect(() => buildSeedEntries(en, frShort, { en: messagesEn, fr: messagesFr })).toThrow(
      /professional details differ/,
    );
  });
});

describe('Unsplash import mapping', () => {
  const photo = (overrides: Partial<UnsplashPhoto>): UnsplashPhoto =>
    UnsplashPhotoSchema.parse({
      id: 'abc_123',
      created_at: '2019-06-01T10:00:00-04:00',
      width: 3000,
      height: 2000,
      likes: 1,
      description: null,
      alt_description: 'a whale skeleton in a museum hall',
      location: { name: 'London, United Kingdom' },
      urls: { raw: 'https://images.unsplash.com/photo-1?ixid=x' },
      links: { html: 'https://unsplash.com/photos/abc_123' },
      ...overrides,
    });

  it('falls back from description to alt text for the title and cycles layout variants', () => {
    const entry = photographEntry(photo({}), 8);
    expect(entry.fields.title).toEqual({
      'en-US': 'a whale skeleton in a museum hall',
      'fr-CA': 'a whale skeleton in a museum hall',
    });
    expect(entry.fields.year).toEqual({ 'en-US': 2019 });
    expect(entry.fields.layoutVariant).toEqual({ 'en-US': 'narrow-end' });
    expect(entry.fields.location).toEqual({
      'en-US': 'London, United Kingdom',
      'fr-CA': 'London, United Kingdom',
    });
  });

  it('truncates alt text to 250 characters and omits a missing location', () => {
    const entry = photographEntry(photo({ alt_description: 'x'.repeat(300), location: null }), 0);
    expect(entry.fields.altText).toEqual({ 'en-US': 'x'.repeat(250), 'fr-CA': 'x'.repeat(250) });
    expect(entry.fields).not.toHaveProperty('location');
  });

  it('features the most-liked non-square photo', () => {
    const square = photo({ id: 'sq', width: 1000, height: 1000, likes: 99 });
    const portrait = photo({ id: 'pt', width: 800, height: 1000, likes: 10 });
    const landscape = photo({ id: 'ls', likes: 5 });
    expect(pickFeatured([square, landscape, portrait])?.id).toBe('pt');
    expect(pickFeatured([square])).toBeUndefined();
  });
});
