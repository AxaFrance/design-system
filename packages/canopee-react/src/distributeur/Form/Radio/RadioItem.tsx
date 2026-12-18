import "@axa-fr/canopee-css/distributeur/Form/Radio/Radio.css";
import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { getOptionClassName } from "../core";

export type RadioItemProps = Omit<
  ComponentPropsWithRef<"input">,
  "checked" | "type"
> & {
  /**
   * Not used by the component: it is forwarded to the underlying input element. Use `className` instead.
   */
  optionClassName?: string;
  /**
   * Label of the radio button.
   */
  label?: ReactNode;
  /**
   * Whether the radio button is checked.
   */
  isChecked?: boolean;
};

const RadioItem = ({
  value = "",
  id,
  isChecked,
  label,
  className = "",
  disabled = false,
  ...otherProps
}: RadioItemProps) => {
  const optionClassName = getOptionClassName(
    className,
    "af-form__radio",
    disabled,
  );
  const generatedId = useId();
  const newId = id ?? generatedId;

  return (
    <div className={optionClassName} key={value as string}>
      <input
        {...otherProps}
        className="af-form__input-radio"
        id={newId}
        type="radio"
        value={value}
        checked={isChecked}
        disabled={disabled}
      />
      <label className="af-form__label" htmlFor={newId}>
        <span className="af-form__description">{label}</span>
      </label>
    </div>
  );
};

RadioItem.displayName = "RadioItem";

export { RadioItem };
