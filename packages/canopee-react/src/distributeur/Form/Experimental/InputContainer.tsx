import "@axa-fr/canopee-css/distributeur/Form/Experimental/InputContainer.css";
import classNames from "classnames";
import type { PropsWithChildren } from "react";

export type InputContainerProps = PropsWithChildren<{
  /**
   * Whether the container stacks its content vertically (label above the input).
   */
  vertical?: boolean;
  /**
   * Additional class name(s) to apply to the container.
   */
  className?: string;
  /**
   * The HTML element used to render the container.
   * Use `fieldset` to group several inputs (e.g. radio or checkbox options).
   * @default "div"
   */
  component?: "div" | "fieldset";
  /**
   * The id(s) of the element(s) labelling the container.
   */
  "aria-labelledby"?: string;
  /**
   * The id(s) of the element(s) describing the container.
   */
  "aria-describedby"?: string;
}>;

export const InputContainer = ({
  children,
  vertical,
  className,
  component: Component = "div",
  ...props
}: InputContainerProps) => {
  const containerClass = classNames(
    "af-input__container",
    { "af-input__container--vertical": vertical },
    className,
  );
  return (
    <Component className={containerClass} {...props}>
      {children}
    </Component>
  );
};
