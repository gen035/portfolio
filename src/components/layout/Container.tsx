import type { ReactNode } from 'react';

/** Page-width wrapper (mockup `.wrap`): centred, max `--container-page`, fluid side padding. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={['max-w-page px-page-x mx-auto w-full', className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}
