import type { Photograph as PhotographData } from '@/types/content';
import { Photograph } from './Photograph';
import './PhotographyGallery.scss';

/**
 * Staggered contact sheet. DOM order = CMS reference order; placement comes from each photo's
 * validated `layoutVariant`, never from its position.
 */
export function PhotographyGallery({ photographs }: { photographs: readonly PhotographData[] }) {
  return (
    <div className="photography-gallery">
      {photographs.map((photo, position) => (
        <Photograph key={photo.id} photo={photo} index={position + 1} interactive />
      ))}
    </div>
  );
}
