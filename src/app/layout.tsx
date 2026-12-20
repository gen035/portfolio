import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { fontVariables } from '@/styles/fonts';

// Temporary shell (PORT-002); replaced by src/app/[locale]/layout.tsx in PORT-013.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
