import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { IconButton } from './Button';
import s from './Modal.module.scss';

interface Props {
  /** Id of the element that names the dialog (its headline), for screen readers. */
  labelledBy?: string;
  /** Accessible name when nothing inside names the dialog. */
  label?: string;
  /** Accessible name of the close button, in the reader's language. */
  closeLabel: string;
  /** Short text beside the close button: what the dialog is, while its headline is scrolled away. */
  toolbar?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A modal dialog over the page, on the native <dialog>: the browser traps focus inside it, makes the page behind
 * inert and closes it on Esc. Used where a side drawer has no room (phones). Tapping the dimmed page closes it too.
 * Focus starts on the element marked `data-autofocus`, if any, and returns to the opener on close.
 * Mount it to open it, unmount it to close it.
 */
export function Modal({ labelledBy, label, closeLabel, toolbar, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // A layout effect, so that on unmount the dialog is closed while it is still in the page and the browser can
  // hand focus back to the control that opened it.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    // Start where the content says (its headline), not on the close button the browser would pick.
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    // Esc: let the owner unmount the dialog instead of the browser closing it behind React's back.
    const onCancel = (e: Event) => {
      e.preventDefault();
      onCloseRef.current();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => {
      dialog.removeEventListener('cancel', onCancel);
      if (dialog.open) dialog.close();
      if (opener?.isConnected && !opener.contains(document.activeElement)) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={s.modal}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      // A press that starts and ends on the backdrop: the dialog element itself is the target only there.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={s.frame}>
        <header className={s.toolbar}>
          <div className={s.toolbarText}>{toolbar}</div>
          <IconButton icon="close" label={closeLabel} onClick={onClose} />
        </header>
        <div className={s.body}>{children}</div>
      </div>
    </dialog>
  );
}
