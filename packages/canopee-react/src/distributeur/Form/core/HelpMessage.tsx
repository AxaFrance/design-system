import type { ReactNode } from "react";

export type HelpMessageProps = {
  /**
   * Help message to display.
   */
  message?: ReactNode;
  /**
   * Whether the help message is rendered.
   * @default true
   */
  isVisible?: boolean;
  /**
   * Id of the help message element, to be referenced by `aria-describedby` on the input.
   */
  id?: string;
};

export const HelpMessage = ({
  message,
  isVisible = true,
  id,
}: HelpMessageProps) =>
  isVisible && (
    <small id={id} className="af-form__help">
      {message}
    </small>
  );
