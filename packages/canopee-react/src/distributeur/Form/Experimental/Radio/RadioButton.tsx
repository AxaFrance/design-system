import "@axa-fr/canopee-css/distributeur/Form/Experimental/Radio.css";
import type { ChangeEvent, InputHTMLAttributes } from "react";

export type RadioButtonProps = {
  /**
   * The id of the radio input, used to link the label to the input.
   */
  id: string;
  /**
   * The name of the radio input. Radios sharing the same name belong to the same group.
   */
  name: string;
  /**
   * The value submitted when this radio is selected.
   */
  value: string;
  /**
   * Whether the radio is disabled.
   */
  disabled?: boolean;
  /**
   * Whether the radio is checked (controlled mode).
   */
  checked?: boolean;
  /**
   * Callback fired when the radio selection changes.
   */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /**
   * The text displayed in the button.
   */
  label: string;
  /**
   * Additional class name(s) to apply to the radio input.
   */
  className?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export const RadioButton = ({
  id,
  name,
  label,
  onChange,
  ...props
}: RadioButtonProps) => (
  <label className="af-radio__button" htmlFor={id}>
    {label}
    <input type="radio" id={id} name={name} onChange={onChange} {...props} />
  </label>
);
