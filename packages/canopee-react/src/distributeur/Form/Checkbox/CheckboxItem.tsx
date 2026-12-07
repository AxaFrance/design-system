import check from "@material-symbols/svg-700/sharp/check.svg";
import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { getOptionClassName } from "../core";

import "@axa-fr/canopee-css/distributeur/Form/Checkbox/Checkbox.css";
import { Svg } from "../../Svg";

export type CheckboxItemProps = Omit<ComponentPropsWithRef<"input">, "type"> & {
  /**
   * Not used by the component: it is forwarded to the underlying input element. Use className instead.
   */
  optionClassName?: string;
  /**
   * Content of the label. Takes precedence over label.
   */
  children?: ReactNode;
  /**
   * Label of the checkbox, used when children is not provided.
   */
  label?: ReactNode;
  /**
   * Whether the checkbox is checked.
   */
  isChecked?: boolean;
  /**
   * Visual variant of the checkbox, used to indicate an error or a warning.
   */
  variant?: "error" | "warning";
};

const CheckboxItem = ({
  disabled = false,
  value = "",
  id,
  children,
  label,
  isChecked,
  className,
  variant,
  ...otherProps
}: CheckboxItemProps) => {
  const newLabel = children || label;
  const generatedId = useId();
  const newId = id ?? generatedId; // id is required on this component
  const optionClassName = getOptionClassName(
    className ?? "",
    "af-form__checkbox",
    disabled,
    variant,
  );
  return (
    <div className={optionClassName}>
      <input
        {...otherProps}
        className="af-form__input-checkbox"
        value={value}
        id={newId}
        disabled={disabled}
        checked={isChecked}
        type="checkbox"
      />
      <label className="af-form__label" htmlFor={newId}>
        <span className="af-form__indicator">
          <Svg role="presentation" className="ok-icon" src={check} />
        </span>
        <span className="af-form__description">{newLabel}</span>
      </label>
    </div>
  );
};

CheckboxItem.displayName = "CheckboxItem";

export { CheckboxItem };
