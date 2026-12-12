import {
  cloneElement,
  type HTMLAttributes,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

export type ToggleButtonProps = {
  /**
   * Element controlling the toggled content. It receives `aria-controls` and `aria-haspopup`.
   */
  children: ReactNode;
  /**
   * Id of the element controlled by the toggle, set as `aria-controls`.
   */
  idControl: string;
};

const ToggleButton = ({ children, idControl }: ToggleButtonProps) =>
  isValidElement(children) &&
  cloneElement<HTMLAttributes<HTMLElement>>(
    children as ReactElement<HTMLAttributes<HTMLElement>>,
    {
      ...(children as ReactElement<HTMLAttributes<HTMLElement>>).props,
      "aria-controls": idControl,
      "aria-haspopup": true,
    },
  );

export { ToggleButton };
