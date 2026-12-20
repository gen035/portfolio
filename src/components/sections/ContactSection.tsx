import { ContactTrigger } from '@/components/forms/ContactTrigger';
import { Section, SectionIndex } from '@/components/layout/Section';
import { DisplayText } from '@/components/ui/Heading';
import { RichText } from '@/components/ui/RichText';
import type { ContactSection as ContactContent } from '@/types/content';
import './ContactSection.scss';

/** Section 03: oversized greeting that opens the contact drawer, plus supporting copy. */
export function ContactSection({ index, contact }: { index: number; contact: ContactContent }) {
  return (
    <Section id="contact" index={index}>
      <div className="contact-section">
        <SectionIndex number={index} />
        <div>
          <DisplayText as="h2" size="l" id="contact-heading">
            <ContactTrigger source="section" className="contact-section__link">
              <RichText document={contact.heading} variant="inline" />
            </ContactTrigger>
          </DisplayText>
          <p className="contact-section__body">{contact.body}</p>
        </div>
      </div>
    </Section>
  );
}
