import type { ReactNode } from "react";
import { SelectionGroup } from "../SelectionGroup";

export type RadioGroupProps = {
  /**
   * Additional class name(s) to apply to the group.
   */
  className?: string;
  /**
   * The radio elements of the group.
   */
  children: ReactNode;
  /**
   * The direction in which the radios are laid out.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * The visual variant of the radios contained in the group.
   * @default "button"
   */
  variant?: "button" | "card";
};

export const RadioGroup = ({
  children,
  orientation = "horizontal",
  variant = "button",
  className,
}: RadioGroupProps) => {
  return (
    <SelectionGroup
      baseClassName="af-radio__group"
      orientation={orientation}
      variant={variant}
      className={className}
    >
      {children}
    </SelectionGroup>
  );
};
