'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import './Dialog.scss';

export type DialogVariant = 'drawer' | 'lightbox' | 'panel';

interface DialogProps {
  open: boolean;
  /** Called for Esc, backdrop clicks and native closes; the parent owns `open`. */
  onClose: () => void;
  variant: DialogVariant;
  labelledBy?: string;
  label?: string;
  /** Element focused after opening; defaults to the browser's first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
  children: ReactNode;
}

/**
 * Safari does not focus links and buttons on mouse click: `document.activeElement` is the body,
 * or a focusable container such as `<main tabindex="-1">`. The control under the last
 * pointer-down is then the opener.
 */
let lastPointerControl: HTMLElement | null = null;

function rememberPointerControl(event: PointerEvent) {
  lastPointerControl =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>('a[href], button, [tabindex]')
      : null;
}

function currentOpener(): HTMLElement | null {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement)) return lastPointerControl;
  if (lastPointerControl && active !== lastPointerControl && active.contains(lastPointerControl)) {
    return lastPointerControl;
  }
  return active;
}

/** Native modal `<dialog>`: top layer, inert background, focus trap; restores focus on close. */
export function Dialog({
  open,
  onClose,
  variant,
  labelledBy,
  label,
  initialFocusRef,
  className,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('pointerdown', rememberPointerControl, true);
    return () => document.removeEventListener('pointerdown', rememberPointerControl, true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = currentOpener();
      dialog.showModal();
      initialFocusRef?.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, initialFocusRef]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      const opener = openerRef.current;
      openerRef.current = null;
      // An opener that no longer exists (e.g. the consent banner) hands focus to the main content.
      if (opener?.isConnected) opener.focus();
      else document.getElementById('main')?.focus({ preventScroll: true });
      onCloseRef.current();
    };
    const handleCancel = (event: Event) => {
      event.preventDefault();
      onCloseRef.current();
    };
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={['dialog', `dialog--${variant}`, className].filter(Boolean).join(' ')}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      // The lightbox keeps the light palette: its ink surface stays dark in both themes.
      data-theme={variant === 'lightbox' ? 'light' : undefined}
      onClick={(event) => {
        // Clicks on the dialog element itself land on the backdrop area.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
