import "@axa-fr/canopee-css/distributeur/Form/Experimental/Checkbox.css";
import type { ReactNode } from "react";
import { SelectionGroup } from "../SelectionGroup";

export type CheckboxGroupProps = {
  /**
   * The checkbox elements of the group.
   */
  children: ReactNode;
  /**
   * Additional class name(s) to apply to the group.
   */
  className?: string;
  /**
   * The direction in which the checkboxes are laid out.
   * Defaults to `vertical` for the `text` variant, `horizontal` otherwise.
   */
  orientation?: "horizontal" | "vertical";
  /**
   * The visual variant of the checkboxes contained in the group.
   * @default "button"
   */
  variant?: "button" | "text" | "card";
};

export const CheckboxGroup = ({
  children,
  className,
  orientation,
  variant = "button",
}: CheckboxGroupProps) => (
  <SelectionGroup
    baseClassName="af-checkbox__group"
    orientation={
      orientation ?? (variant === "text" ? "vertical" : "horizontal")
    }
    variant={variant}
    className={className}
  >
    {children}
  </SelectionGroup>
);
