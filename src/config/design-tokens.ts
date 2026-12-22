/**
 * Single source of design tokens. `npm run tokens` generates
 * src/styles/tokens.css (Tailwind @theme + CSS custom properties) and
 * src/styles/_breakpoints.scss. Never edit the generated files by hand.
 */
const color = {
  paper: '#f2efe9',
  'paper-2': '#e8e4dc',
  ink: '#17160f',
  'ink-2': '#3a372f',
  muted: '#625d53',
  rule: '#d6d1c6',
  accent: '#a3301c',
  'on-dark': '#cfc9bd',
  'on-dark-rule': '#5a554b',
  'scrim-lightbox': 'rgb(14 13 10 / 0.92)',
  'scrim-drawer': 'rgb(23 22 15 / 0.45)',
} as const;

export const designTokens = {
  color,
  /** Dark-theme overrides; keys must exist in `color`. */
  colorDark: {
    paper: '#151410',
    'paper-2': '#1e1d19',
    ink: '#ece8df',
    'ink-2': '#c4bfb3',
    muted: '#9a9487',
    rule: '#36332c',
    accent: '#e2694f',
    'scrim-drawer': 'rgb(0 0 0 / 0.6)',
  } satisfies Partial<Record<keyof typeof color, string>>,
  /** State colours reference palette colours. */
  state: {
    focus: 'var(--color-accent)',
    error: 'var(--color-accent)',
    'selection-bg': 'var(--color-accent)',
    'selection-fg': 'var(--color-paper)',
  },
  font: {
    serif: "var(--font-instrument-serif), 'Times New Roman', serif",
    sans: 'var(--font-geist), system-ui, sans-serif',
    mono: 'var(--font-geist-mono), ui-monospace, monospace',
  },
  /** Type scale: size, line height, tracking. */
  text: {
    'display-xl': {
      size: 'clamp(2.75rem, 1.86rem + 4.47vw, 5.75rem)',
      lineHeight: '0.98',
      tracking: '-0.025em',
    },
    'display-l': {
      size: 'clamp(3rem, 1.78rem + 6.1vw, 7.5rem)',
      lineHeight: '0.95',
      tracking: '-0.03em',
    },
    'display-m': {
      size: 'clamp(2.75rem, 2.21rem + 2.68vw, 4rem)',
      lineHeight: '0.95',
      tracking: '-0.025em',
    },
    'heading-l': {
      size: 'clamp(2.5rem, 1.96rem + 2.69vw, 4.25rem)',
      lineHeight: '1',
      tracking: '-0.02em',
    },
    lede: { size: 'clamp(1.5rem, 1.32rem + 0.88vw, 2rem)', lineHeight: '1.2', tracking: '0' },
    body: { size: '1rem', lineHeight: '1.6', tracking: '0' },
    lead: { size: '1.0625rem', lineHeight: '1.6', tracking: '0' },
    nav: { size: '0.875rem', lineHeight: '1.4', tracking: '0' },
    meta: { size: '0.75rem', lineHeight: '1.5', tracking: '0.02em' },
    'meta-s': { size: '0.6875rem', lineHeight: '1.4', tracking: '0.04em' },
    error: { size: '0.8125rem', lineHeight: '1.4', tracking: '0' },
    wordmark: { size: '1.375rem', lineHeight: '1.2', tracking: '-0.01em' },
    'wordmark-s': { size: '1.125rem', lineHeight: '1.2', tracking: '-0.01em' },
  },
  fontWeight: { regular: '400', medium: '500', semibold: '600' },
  spacing: {
    'page-x': 'clamp(1.25rem, 4vw, 3rem)',
    'hero-top': 'clamp(3rem, 8vw, 6.5rem)',
    'hero-bottom': 'clamp(3.5rem, 8vw, 6rem)',
    'section-top': '1.75rem',
    'section-bottom': 'clamp(4rem, 9vw, 7.5rem)',
    'section-head-gap': 'clamp(2.25rem, 5vw, 4rem)',
    'column-gap': '2rem',
    'hero-gap': 'clamp(2rem, 6vw, 5.5rem)',
    'gallery-gap': 'clamp(0.75rem, 1.6vw, 1.25rem)',
    'gallery-row-gap': 'clamp(1.75rem, 4vw, 3rem)',
    'gallery-drop': 'min(12vw, 10rem)',
  },
  layout: {
    container: '77.5rem',
    'header-height': '4rem',
    'grid-columns': '12',
  },
  measure: {
    hero: '46ch',
    photo: '52ch',
    lede: '30ch',
    contact: '40ch',
    legal: '65ch',
  },
  /** Mobile-first min-width breakpoints. */
  breakpoint: { sm: '35rem', md: '55rem', lg: '77.5rem' },
  border: { hairline: '1px' },
  radius: { pill: '999px', none: '0' },
  /** The design intentionally uses no shadows. */
  shadow: {},
  aspect: { landscape: '3 / 2', portrait: '4 / 5', square: '1 / 1', tall: '2 / 3' },
  opacity: { disabled: '0.6' },
  motion: {
    ease: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
    'duration-fast': '150ms',
    'duration-base': '200ms',
    'duration-drawer': '420ms',
  },
  layer: { header: '20', banner: '30' },
  focus: { 'ring-width': '2px', 'ring-offset': '3px' },
} as const;

export type DesignTokens = typeof designTokens;
export type Breakpoint = keyof DesignTokens['breakpoint'];
