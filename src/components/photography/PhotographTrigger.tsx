'use client';

import type { ReactNode } from 'react';
import { track } from '@/lib/analytics/track';
import { useOpenPhoto } from './PhotographyLightbox';

/** Button around a gallery image that opens it in the lightbox. */
export function PhotographTrigger({
  index,
  photoId,
  label,
  children,
}: {
  /** 0-based position in the gallery. */
  index: number;
  photoId: string;
  label: string;
  children: ReactNode;
}) {
  const openPhoto = useOpenPhoto();
  return (
    <button
      type="button"
      className="photograph__trigger"
      aria-label={label}
      onClick={() => {
        track({ name: 'photo_open', params: { photo_id: photoId, photo_index: index + 1 } });
        openPhoto(index);
      }}
    >
      {children}
    </button>
  );
}
