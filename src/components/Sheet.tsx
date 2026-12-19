import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import s from "./Sheet.module.css";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (it's still announced). */
  hideTitle?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Bottom sheet on phones, centred dialog on larger screens. Built on the
 * native <dialog>: focus trapping, Esc-to-close, an inert background and
 * focus restoration come from the browser instead of custom code.
 * Rendered into <body> through a portal so a sheet opened from inside a form
 * (e.g. the new-address form inside checkout) never nests one form in another.
 */
export function Sheet({ open, onClose, title, hideTitle, children, footer }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return createPortal(
    <dialog
      ref={ref}
      className={s.dialog}
      aria-labelledby="sheet-title"
      onClose={onClose}
      // React events bubble through portals along the component tree, so stop
      // a form submit inside the sheet from also submitting a form around it.
      onSubmit={(e) => e.stopPropagation()}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> element itself.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <div className={s.panel}>
          <header className={s.head}>
            <h2 id="sheet-title" className={hideTitle ? "visually-hidden" : s.title}>
              {title}
            </h2>
            <button type="button" className={s.close} onClick={onClose} aria-label="Close">
              <Icon name="close" />
            </button>
          </header>
          <div className={s.body}>{children}</div>
          {footer && <footer className={s.foot}>{footer}</footer>}
        </div>
      )}
    </dialog>,
    document.body,
  );
}
