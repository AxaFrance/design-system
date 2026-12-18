import React, { type ComponentPropsWithRef, type ReactNode } from "react";
import type { Option } from "../core";
import { CheckboxItem } from "./CheckboxItem";
import { CheckboxModes } from "./CheckboxModes";
import { getClassName } from "../../utilities";

type OnChange = {
  /**
   * Callback fired when an option is checked or unchecked, with the new list of checked values.
   */
  onChange?: (data: {
    values: string[];
    target: { value: string; checked: boolean };
    name?: string;
    id?: string;
  }) => void;
};

export type CheckboxProps = Omit<
  ComponentPropsWithRef<typeof CheckboxItem>,
  "value" | "label" | "checked" | "onChange"
> & {
  /**
   * List of options to display, one checkbox per option.
   */
  options: Option[];
  /**
   * Values of the checked options.
   * @default []
   */
  values?: string[];
  /**
   * Content rendered as the label of each checkbox, instead of the option label.
   */
  children?: ReactNode;
  /**
   * Display mode of the checkboxes, which determines their style.
   * @default "default"
   */
  mode?: keyof typeof CheckboxModes;
} & OnChange;

const defaultClassName = (mode: string) => {
  switch (mode) {
    case CheckboxModes.default:
      return "af-form__checkbox-custom";
    case CheckboxModes.classic:
      return "af-form__checkbox";
    default:
      return `af-form__checkbox-${mode}`;
  }
};

const CheckboxInner = ({
  id,
  name,
  options,
  disabled,
  children,
  values = [],
  mode = CheckboxModes.default,
  onChange = () => {},
  className,
  ...otherProps
}: CheckboxProps) => {
  const itemClassName = defaultClassName(mode);
  const componentClassName = getClassName({
    baseClassName: "af-form__checkbox-container",
    className,
  });
  const handleOnChange: React.ChangeEventHandler<HTMLInputElement> = ({
    target: { value, checked },
  }) => {
    const newValues = checked
      ? [...values, value]
      : values.filter((v) => v !== value);
    onChange({ values: newValues, target: { value, checked }, id, name });
  };

  return (
    <div className={componentClassName}>
      {options.map((option) => {
        const isChecked = values ? values.indexOf(option.value) >= 0 : false;

        return (
          <CheckboxItem
            {...otherProps}
            onChange={handleOnChange}
            key={option.value}
            className={itemClassName}
            isChecked={isChecked}
            name={name}
            disabled={option.disabled || disabled}
            {...option}
          >
            {children}
          </CheckboxItem>
        );
      })}
    </div>
  );
};

CheckboxInner.displayName = "Checkbox";

export const Checkbox = CheckboxInner;
