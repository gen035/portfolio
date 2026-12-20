import type { ReactNode } from 'react';

// `<html>` lives in `[locale]/layout.tsx`; this pass-through exists so the root
// `not-found.tsx` (requests outside any locale) has a layout.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
