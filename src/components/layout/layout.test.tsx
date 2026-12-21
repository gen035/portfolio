import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as NextNavigation from 'next/navigation';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/test/render';
import { LanguageSwitcher } from './LanguageSwitcher';
import { MobileNavigation } from './MobileNavigation';
import { Section } from './Section';
import { SiteFooter } from './SiteFooter';
import { ThemeToggle } from './ThemeToggle';

const navigation = vi.hoisted(() => ({ pathname: '/en', replace: vi.fn() }));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof NextNavigation>()),
  usePathname: () => navigation.pathname,
  useRouter: () => ({ replace: navigation.replace, push: vi.fn(), prefetch: vi.fn() }),
}));

afterEach(() => {
  navigation.replace.mockReset();
  navigation.pathname = '/en';
  window.location.hash = '';
});

describe('LanguageSwitcher', () => {
  it('switches to French keeping the current section hash', async () => {
    window.location.hash = '#photography';
    renderWithIntl(<LanguageSwitcher />);
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Français' }));
    expect(navigation.replace).toHaveBeenCalledExactlyOnceWith('/fr#photography');
  });

  it('maps localized legal slugs back to English', async () => {
    navigation.pathname = '/fr/politique-de-temoins';
    renderWithIntl(<LanguageSwitcher />, { locale: 'fr' });
    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(navigation.replace).toHaveBeenCalledExactlyOnceWith('/en/cookie-policy');
  });

  it('does nothing for the current language', async () => {
    renderWithIntl(<LanguageSwitcher />);
    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(navigation.replace).not.toHaveBeenCalled();
  });
});

describe('MobileNavigation', () => {
  it('toggles aria-expanded, closes on Escape with focus restored, and on link click', async () => {
    const user = userEvent.setup();
    renderWithIntl(
      <MobileNavigation>
        <a href="#engineering">Engineering</a>
      </MobileNavigation>,
    );
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const link = screen.getByRole('link', { name: 'Engineering' });
    link.focus();
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await user.click(button);
    link.addEventListener('click', (event) => event.preventDefault());
    await user.click(screen.getByRole('link', { name: 'Engineering' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Section', () => {
  it('labels the section by its heading and announces a readable index', () => {
    renderWithIntl(
      <Section id="engineering" index={1} heading="Engineering">
        <p>body</p>
      </Section>,
    );
    expect(screen.getByRole('region', { name: 'Engineering' })).toHaveAttribute(
      'id',
      'engineering',
    );
    expect(screen.getByText('Section 1')).toHaveClass('visually-hidden');
    expect(screen.getByText('01')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('SiteFooter', () => {
  it('shows the current year without number grouping and links both legal pages', () => {
    vi.useFakeTimers({ now: new Date('2027-03-01T12:00:00Z'), toFake: ['Date'] });
    renderWithIntl(<SiteFooter ownerName="Gen" socialLinks={[]} />, { locale: 'fr' });
    expect(screen.getByText('© 2027 Gen')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Politique de confidentialité' })).toHaveAttribute(
      'href',
      '/fr/politique-de-confidentialite',
    );
    vi.useRealTimers();
  });
});

describe('ThemeToggle', () => {
  let changeListener: ((event: MediaQueryListEvent) => void) | undefined;
  const removeEventListener = vi.fn();

  function stubMatchMedia() {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: false,
        media: query,
        addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) => {
          changeListener = listener;
        },
        removeEventListener,
      })),
    );
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    changeListener = undefined;
    removeEventListener.mockClear();
  });

  it('toggles the theme and persists the choice', async () => {
    stubMatchMedia();
    document.documentElement.dataset.theme = 'light';
    const user = userEvent.setup();
    renderWithIntl(<ThemeToggle />);
    const button = screen.getByRole('button');

    await user.click(button);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('gpm-theme')).toBe('dark');

    await user.click(button);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('gpm-theme')).toBe('light');
  });

  it('follows system changes while nothing is stored', () => {
    stubMatchMedia();
    document.documentElement.dataset.theme = 'light';
    const { unmount } = renderWithIntl(<ThemeToggle />);
    expect(changeListener).toBeDefined();
    changeListener?.({ matches: true } as MediaQueryListEvent);
    expect(document.documentElement.dataset.theme).toBe('dark');
    const listener = changeListener;
    unmount();
    expect(removeEventListener).toHaveBeenCalledWith('change', listener);
  });

  it('ignores system changes once a theme is stored', () => {
    stubMatchMedia();
    localStorage.setItem('gpm-theme', 'light');
    document.documentElement.dataset.theme = 'light';
    renderWithIntl(<ThemeToggle />);
    expect(changeListener).toBeDefined();
    changeListener?.({ matches: true } as MediaQueryListEvent);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('renders both French labels', () => {
    stubMatchMedia();
    renderWithIntl(<ThemeToggle />, { locale: 'fr' });
    expect(screen.getByText('Passer au thème sombre')).toBeInTheDocument();
    expect(screen.getByText('Passer au thème clair')).toBeInTheDocument();
  });
});
