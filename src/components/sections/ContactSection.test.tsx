import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ContactDialog } from '@/components/forms/ContactDialog';
import { ContactDialogProvider } from '@/components/forms/ContactDialogProvider';
import siteFr from '@/content/snapshot/site.fr.json';
import { SiteContentSchema } from '@/types/content';
import { renderWithIntl } from '@/test/render';
import { ContactSection } from './ContactSection';

const { contact } = SiteContentSchema.parse(siteFr).home;

describe('ContactSection', () => {
  it('labels the region with the greeting, links to /contact and opens the drawer', async () => {
    renderWithIntl(
      <ContactDialogProvider>
        <ContactSection index={3} contact={contact} />
        <ContactDialog sectionIndex={3} heading="Dites bonjour." intro="x" successBody="y" />
      </ContactDialogProvider>,
      { locale: 'fr' },
    );
    const region = screen.getByRole('region', { name: 'Dites bonjour.' });
    expect(region).toHaveAttribute('id', 'contact');
    expect(screen.getByText('Section 3')).toBeInTheDocument();

    const link = screen.getByRole('link', { name: 'Dites bonjour.' });
    expect(link).toHaveAttribute('href', '/fr/contact');
    await userEvent.click(link);
    expect(screen.getByLabelText('Nom')).toHaveFocus();
  });
});
