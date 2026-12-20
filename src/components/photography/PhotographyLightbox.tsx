'use client';

import { useTranslations } from 'next-intl';
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { useContactDialog, type ContactRequest } from '@/components/forms/ContactDialogProvider';
import { buttonClassName } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { TrackedLink } from '@/components/ui/TrackedLink';
import type { Photograph } from '@/types/content';
import { ImageCaption } from './ImageCaption';
import './PhotographyLightbox.scss';

const LightboxContext = createContext<((index: number) => void) | null>(null);

export function useOpenPhoto(): (index: number) => void {
  const open = useContext(LightboxContext);
  if (!open) throw new Error('useOpenPhoto must be used within PhotographyLightbox');
  return open;
}

/** Provides `openPhoto` to the gallery triggers and renders the modal viewer. */
export function PhotographyLightbox({
  photographs,
  children,
}: {
  photographs: readonly Photograph[];
  children: ReactNode;
}) {
  const t = useTranslations();
  const { openContact } = useContactDialog();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // Opened only after the viewer has closed and returned focus to the photo, so the drawer
  // restores focus there too.
  const pendingContact = useRef<ContactRequest | null>(null);
  const photo = openIndex === null ? undefined : photographs[openIndex];

  const onClose = () => {
    setOpenIndex(null);
    const request = pendingContact.current;
    pendingContact.current = null;
    if (request) openContact(request);
  };

  const askAbout = (current: Photograph) => {
    pendingContact.current = {
      topic: 'photo',
      message: t('contact.photoMessage', { photo: current.title }),
      source: 'lightbox',
    };
    setOpenIndex(null);
  };

  return (
    <LightboxContext.Provider value={setOpenIndex}>
      {children}
      <Dialog
        open={photo !== undefined}
        onClose={onClose}
        variant="lightbox"
        label={t('photography.viewer')}
      >
        {photo && openIndex !== null ? (
          <figure className="photography-lightbox">
            <ResponsiveImage
              image={photo.image}
              alt={photo.altText}
              sizes="92vw"
              className="photography-lightbox__image"
            />
            <div className="photography-lightbox__bar">
              <ImageCaption
                index={openIndex + 1}
                title={photo.title}
                location={photo.location}
                year={photo.year}
                tone="on-dark"
              />
              <div className="photography-lightbox__actions">
                {photo.externalUrl ? (
                  <TrackedLink
                    href={photo.externalUrl}
                    external
                    className={buttonClassName({ variant: 'quiet-light', size: 'compact' })}
                    event={{
                      name: 'outbound_click',
                      params: {
                        destination: photo.license === 'unsplash' ? 'unsplash' : 'other',
                        placement: 'lightbox',
                      },
                    }}
                  >
                    {t('photography.viewExternal')}
                  </TrackedLink>
                ) : null}
                <button
                  type="button"
                  className={buttonClassName({ variant: 'light', size: 'compact' })}
                  onClick={() => askAbout(photo)}
                >
                  {t('photography.askAbout')}
                </button>
                <button
                  type="button"
                  className={buttonClassName({ variant: 'quiet-light', size: 'compact' })}
                  onClick={() => setOpenIndex(null)}
                >
                  {t('common.close')}
                  <Icon name="close" />
                </button>
              </div>
            </div>
            <p className="photography-lightbox__license meta">
              {photo.license === 'unsplash'
                ? t('photography.license.unsplash')
                : t('photography.license.allRightsReserved')}
            </p>
          </figure>
        ) : null}
      </Dialog>
    </LightboxContext.Provider>
  );
}
