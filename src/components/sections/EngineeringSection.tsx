import { Section } from '@/components/layout/Section';
import { RichText } from '@/components/ui/RichText';
import type { EngineeringSection as EngineeringContent } from '@/types/content';
import { DetailList } from './DetailList';
import './EngineeringSection.scss';

/** Section 01: editorial lede and professional details in the offset second column. */
export function EngineeringSection({
  index,
  engineering,
}: {
  index: number;
  engineering: EngineeringContent;
}) {
  return (
    <Section id="engineering" index={index} heading={engineering.heading}>
      <div className="engineering">
        <div className="engineering__body">
          <p className="engineering__lede">
            <RichText document={engineering.intro} variant="inline" />
          </p>
          <DetailList details={engineering.details} />
        </div>
      </div>
    </Section>
  );
}
