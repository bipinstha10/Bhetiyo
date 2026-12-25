import {
  useId,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { TEXT } from "../text.ts";
import { CloseIcon } from "./icons.tsx";

interface ModalProps {
  title: string;
  // Without the header, the content needs its own way to close.
  showHeader?: boolean;
  className?: string;
  children: ReactNode;
  onClose: () => void;
}

export function Modal({
  title,
  showHeader = true,
  className = "",
  children,
  onClose,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Closing it before it is removed returns the focus to where it was.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Otherwise the close button, which comes first, would have the focus.
    element?.querySelector("input")?.focus();

    return () => element?.close();
  }, []);

  // The content covers the whole dialog, so only the backdrop is left.
  function closeOnBackdrop(event: PointerEvent) {
    if (event.target === dialog.current) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialog}
      className={`modal ${className}`}
      aria-labelledby={showHeader ? titleId : undefined}
      aria-label={showHeader ? undefined : title}
      onPointerDown={closeOnBackdrop}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="modal-content">
        {showHeader && (
          <div className="modal-header">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="modal-close" onClick={onClose}>
              <CloseIcon />
              {TEXT.close}
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
