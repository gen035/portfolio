import { Section } from '@/components/layout/Section';
import { PhotographyGallery } from '@/components/photography/PhotographyGallery';
import { PhotographyLightbox } from '@/components/photography/PhotographyLightbox';
import { RichText } from '@/components/ui/RichText';
import { SocialLinks } from '@/components/ui/SocialLinks';
import type { PhotographySection as PhotographyContent } from '@/types/content';
import './PhotographySection.scss';

/** Section 02: offset introduction with profile links, then the staggered gallery. */
export function PhotographySection({
  index,
  photography,
}: {
  index: number;
  photography: PhotographyContent;
}) {
  return (
    <Section id="photography" index={index} heading={photography.heading}>
      <div className="photography-intro">
        <div className="photography-intro__body">
          <p className="photography-intro__text">
            <RichText document={photography.intro} variant="inline" />
          </p>
          {photography.links.length > 0 ? (
            <SocialLinks
              links={photography.links}
              placement="photography"
              arrow
              className="photography-intro__links meta"
            />
          ) : null}
        </div>
      </div>
      <PhotographyLightbox photographs={photography.photographs}>
        <PhotographyGallery photographs={photography.photographs} />
      </PhotographyLightbox>
    </Section>
  );
}
