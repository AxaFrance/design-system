import {
  type ComponentProps,
  type OptionHTMLAttributes,
  type PropsWithChildren,
} from "react";

import { type ConsumerFieldProps, Field } from "../core";
import { Select } from "./Select";

export type SelectInputProps = ConsumerFieldProps &
  ComponentProps<typeof Select> & {
    /**
     * List of options of the select, each one rendered as an `option` element with its `label` as content.
     */
    options: OptionHTMLAttributes<HTMLOptionElement>[];
  };

const SelectInput = ({
  label,
  options,
  children,
  ...props
}: PropsWithChildren<SelectInputProps>) => (
  <Field
    label={label}
    fieldClassNameSuffix="select"
    {...props}
    renderInput={({
      inputClassName,
      id,
      ariaInvalid,
      errorId,
      ...otherSelectProps
    }) => (
      <>
        <Select
          id={id}
          className={inputClassName}
          aria-describedby={errorId}
          aria-invalid={ariaInvalid}
          {...otherSelectProps}
        >
          {options.map(({ label: optionLabel, ...option }) => (
            <option key={option.value?.toString()} {...option}>
              {optionLabel}
            </option>
          ))}
        </Select>
        {children}
      </>
    )}
  />
);

SelectInput.displayName = "SelectInput";

export { SelectInput };
