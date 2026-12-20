import type { ReactNode } from 'react';

// Temporary shell (PORT-002); replaced by src/app/[locale]/layout.tsx in PORT-013.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-CA">
      <body>{children}</body>
    </html>
  );
}
