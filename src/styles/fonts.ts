import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';

// next/font self-hosts these at build time: visitors make no requests to Google.
export const instrumentSerif = Instrument_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-instrument-serif',
});

export const geist = Geist({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-geist',
});

export const geistMono = Geist_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-geist-mono',
  preload: false,
});

export const fontVariables = [instrumentSerif.variable, geist.variable, geistMono.variable].join(
  ' ',
);
