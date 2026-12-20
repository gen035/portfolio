'use client';

import { useTranslations } from 'next-intl';
import { useId, useRef, type ReactNode } from 'react';
import { buttonClassName } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { ContactForm } from './ContactForm';
import { useContactDialog } from './ContactDialogProvider';
import './ContactDialog.scss';

/** Right-side contact drawer; focuses the name field on open and restores focus on close. */
export function ContactDialog({
  sectionIndex,
  heading,
  intro,
  successBody,
}: {
  sectionIndex: number;
  heading: ReactNode;
  intro: string;
  successBody: string;
}) {
  const t = useTranslations();
  const { request, closeContact } = useContactDialog();
  const nameRef = useRef<HTMLInputElement>(null);
  const headingId = useId();

  return (
    <Dialog
      open={request !== null}
      onClose={closeContact}
      variant="drawer"
      labelledBy={headingId}
      initialFocusRef={nameRef}
    >
      <div className="contact-dialog">
        <div className="contact-dialog__top meta">
          <span>{t('contact.dialogIndex', { number: String(sectionIndex).padStart(2, '0') })}</span>
          <button
            type="button"
            className={buttonClassName({ variant: 'quiet', size: 'compact' })}
            onClick={closeContact}
          >
            {t('common.close')}
            <Icon name="close" />
          </button>
        </div>
        {request ? (
          <ContactForm
            key={request.id}
            heading={heading}
            headingLevel={2}
            headingId={headingId}
            intro={intro}
            successBody={successBody}
            initialTopic={request.topic}
            initialMessage={request.message}
            nameInputRef={nameRef}
            onBack={closeContact}
          />
        ) : null}
      </div>
    </Dialog>
  );
}
