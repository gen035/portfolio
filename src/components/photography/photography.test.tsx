import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ContactDialog } from '@/components/forms/ContactDialog';
import { ContactDialogProvider } from '@/components/forms/ContactDialogProvider';
import siteEn from '@/content/snapshot/site.en.json';
import { SiteContentSchema, type Photograph } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { ImageCaption } from './ImageCaption';
import { PhotographyGallery } from './PhotographyGallery';
import { PhotographyLightbox } from './PhotographyLightbox';

const analytics = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('@/lib/analytics/track', () => ({ track: analytics.track }));

const photos = SiteContentSchema.parse(siteEn).home.photography.photographs;
const [first, second] = photos as [Photograph, Photograph, ...Photograph[]];
const named: Photograph[] = [
  { ...first, id: 'a', title: 'Alpha', location: 'London', year: 2019 },
  { ...second, id: 'b', title: 'Beta' },
];

function renderGallery(photographs: Photograph[]) {
  return renderWithIntl(
    <ContactDialogProvider>
      <PhotographyLightbox photographs={photographs}>
        <PhotographyGallery photographs={photographs} />
      </PhotographyLightbox>
      <ContactDialog sectionIndex={3} heading="Say bonjour." intro="Tell me." successBody="Soon." />
    </ContactDialogProvider>,
  );
}

const captions = () =>
  Array.from(document.querySelectorAll('.photography-gallery figcaption > span:first-child')).map(
    (span) => span.textContent,
  );

describe('PhotographyGallery', () => {
  it('follows content order when photos are reordered', () => {
    const { rerender } = renderGallery(named);
    expect(captions()).toEqual(['01 — Alpha', '02 — Beta']);
    rerender(
      <ContactDialogProvider>
        <PhotographyLightbox photographs={[...named].reverse()}>
          <PhotographyGallery photographs={[...named].reverse()} />
        </PhotographyLightbox>
      </ContactDialogProvider>,
    );
    expect(captions()).toEqual(['01 — Beta', '02 — Alpha']);
  });

  it('applies the CMS layout variant as a modifier class', () => {
    renderGallery(named);
    expect(
      screen.getByRole('button', { name: 'Open photo 01: Alpha' }).closest('figure'),
    ).toHaveClass(`photograph--${first.layoutVariant}`);
  });
});

describe('ImageCaption', () => {
  it('omits the place span without location and year', () => {
    renderWithIntl(<ImageCaption index={2} title="Beta" />);
    const caption = document.querySelector('figcaption');
    expect(caption?.children).toHaveLength(1);
    expect(caption).toHaveTextContent('02 — Beta');
  });

  it('joins location and year', () => {
    renderWithIntl(<ImageCaption index={1} title="Alpha" location="London" year={2019} />);
    expect(screen.getByText('London, 2019')).toBeInTheDocument();
  });
});

describe('PhotographyLightbox', () => {
  it('tracks photo_open and shows the photo with its license', async () => {
    renderGallery(named);
    await userEvent.click(screen.getByRole('button', { name: 'Open photo 01: Alpha' }));
    expect(analytics.track).toHaveBeenCalledWith({
      name: 'photo_open',
      params: { photo_id: 'a', photo_index: 1 },
    });
    const viewer = screen.getByRole('dialog', { name: 'Photo viewer' });
    expect(within(viewer).getByText('London, 2019')).toBeInTheDocument();
    expect(within(viewer).getByText('Free to use under the Unsplash License')).toBeInTheDocument();
  });

  it('hands over to the contact drawer with a prefilled photo message', async () => {
    const user = userEvent.setup();
    renderGallery(named);
    const trigger = screen.getByRole('button', { name: 'Open photo 02: Beta' });
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Ask about this photo' }));

    expect(document.querySelector('dialog.dialog--lightbox')).not.toHaveAttribute('open');
    expect(screen.getByRole('radio', { name: 'A photo' })).toBeChecked();
    expect(screen.getByLabelText('Message')).toHaveValue('Hi Gen, I’m writing about “Beta”.\n\n');
    expect(screen.getByLabelText('Name')).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(trigger).toHaveFocus();
  });
});
