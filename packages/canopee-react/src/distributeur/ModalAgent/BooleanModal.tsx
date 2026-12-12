import React, { type ReactNode } from "react";
import { Button, getClassName, Modal } from "../../distributeur";
import { Body } from "./components/Body";
import { Footer } from "./components/Footer";
import { Header, type ModalHeaderProps } from "./components/Header";
import type { ModalProps } from "./Modal";

const defaultClassName = "af-modal";

export type BooleanModalProps = React.DetailedHTMLProps<
  React.DialogHTMLAttributes<HTMLDialogElement>,
  HTMLDialogElement
> &
  Omit<ModalHeaderProps, "children" | "onCancel" | "title" | "titleId"> &
  Pick<ModalProps, "size"> & {
    /**
     * Title of the modal, displayed in the header.
     * Also used as the `aria-label` of the <dialog> element for accessibility.
     */
    title: string;
    /**
     * Callback function called when the modal is submitted.
     * @param event The event that triggered the submission, can be a mouse click or a keyboard event.
     * @returns void
     */
    onSubmit: (event: React.MouseEvent | React.KeyboardEvent) => void;
    /**
     * Callback function called when the modal is cancelled.
     * @param event The event that triggered the cancellation, can be a mouse click or a keyboard event.
     * @returns void
     */
    onCancel: (event: React.MouseEvent | React.KeyboardEvent) => void;
    /**
     * Id of the `<dialog>` element.
     */
    id: string;
    /**
     * Content of the modal body.
     */
    children: ReactNode;
    /**
     * Text content of the submit button.
     * @default "Valider"
     */
    submitTitle?: string;
    /**
     * Text content of the cancel button.
     * @default "Annuler"
     */
    cancelTitle?: string;
    /**
     * Additional class name(s) to apply to the component.
     */
    className?: string;
  };

const BooleanModal = ({
  children,
  title,
  submitTitle = "Valider",
  cancelTitle = "Annuler",
  className,
  onCancel,
  onSubmit,
  closeButtonAriaLabel,
  ...props
}: BooleanModalProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });
  return (
    <Modal
      className={componentClassName}
      onOutsideTap={onCancel}
      title={title}
      {...props}
    >
      <Header onCancel={onCancel} closeButtonAriaLabel={closeButtonAriaLabel}>
        {title}
      </Header>
      <Body>{children}</Body>
      <Footer>
        <Button variant="secondary" onClick={onCancel}>
          {cancelTitle}
        </Button>
        <Button onClick={onSubmit} variant="validated">
          {submitTitle}
        </Button>
      </Footer>
    </Modal>
  );
};

BooleanModal.displayName = "BooleanModal";
export { BooleanModal };
