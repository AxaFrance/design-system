import type { ReactNode } from "react";
import { CheckboxItem, type CheckboxItemProps } from "./CheckboxItem";

export type CheckboxTextProps = CheckboxItemProps & {
  /**
   * The text displayed next to the checkbox.
   */
  label: ReactNode;
  /**
   * The name of the checkbox input, submitted with its value.
   */
  name: string;
};

export const CheckboxText = ({ id, label, ...props }: CheckboxTextProps) => (
  <label htmlFor={id} className="af-checkbox__text">
    <CheckboxItem id={id} {...props} />
    <span className="af-checkbox__label">{label}</span>
  </label>
);
