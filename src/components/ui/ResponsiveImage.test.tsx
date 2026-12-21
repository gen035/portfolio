import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResponsiveImage } from './ResponsiveImage';

const image = { width: 1600, height: 1067, contentType: 'image/jpeg' };

describe('ResponsiveImage', () => {
  it('offers Contentful images as AVIF with an <img> fallback', () => {
    const { container } = render(
      <ResponsiveImage
        image={{ ...image, url: 'https://images.ctfassets.net/space/asset/photo.jpg' }}
        alt="Harbour at dusk"
        sizes="100vw"
      />,
    );
    const source = container.querySelector('picture > source');
    expect(source).toHaveAttribute('type', 'image/avif');
    const candidates = source?.getAttribute('srcset')?.split(', ') ?? [];
    expect(candidates.length).toBeGreaterThan(1);
    for (const candidate of candidates) expect(candidate).toMatch(/[?&]fm=avif[& ]/);
    expect(container.querySelector('picture > img')).toHaveAttribute('alt', 'Harbour at dusk');
  });

  it('serves root-relative files without an AVIF source the loader cannot produce', () => {
    const { container } = render(
      <ResponsiveImage image={{ ...image, url: '/og-image.png' }} alt="" sizes="100vw" />,
    );
    expect(container.querySelector('source')).toBeNull();
    expect(container.querySelector('picture > img')).not.toBeNull();
  });
});
