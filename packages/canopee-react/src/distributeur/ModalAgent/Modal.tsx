import { type ReactNode } from "react";
import { getClassName } from "../utilities";

export type ModalProps = React.DetailedHTMLProps<
  React.DialogHTMLAttributes<HTMLDialogElement>,
  HTMLDialogElement
> & {
  /**
   * Size of the modal.
   */
  size?: "lg" | "sm";
  /**
   * The content of the modal.
   */
  children: ReactNode;
  /**
   * Callback called when the user clicks outside the modal content (on the backdrop).
   */
  onOutsideTap: (event: React.MouseEvent | React.KeyboardEvent) => void;
  /**
   * `aria-label` of the modal, used for accessibility.
   * When omitted, name the modal with `aria-labelledby` and the `titleId` of its
   * `ModalHeader`.
   * @default ""
   */
  title?: string;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Ref of the `<dialog>` element, e.g. to call `showModal()` and `close()`.
   */
  ref?: React.Ref<HTMLDialogElement>;
};

const Modal = ({
  className,
  title = "",
  onOutsideTap,
  children,
  size,
  ...props
}: ModalProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-modal",
    modifiers: [size],
    className,
  });

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      aria-label={title || undefined}
      className={componentClassName}
      onClick={onOutsideTap}
      {...props}
    >
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events */}
      <div
        className="af-modal__dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="af-modal__content">{children}</div>
      </div>
    </dialog>
  );
};

Modal.displayName = "Modal";

export { Modal };
