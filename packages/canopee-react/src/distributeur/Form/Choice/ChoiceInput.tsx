import { type ComponentPropsWithRef } from "react";
import { Field, type ConsumerFieldProps } from "../core";
import { Choice } from "./Choice";

export type ChoiceInputProps = ComponentPropsWithRef<typeof Choice> &
  ConsumerFieldProps;

const defaultOptions = [
  { label: "Oui", value: true },
  { label: "Non", value: false },
];

const ChoiceInput = ({
  label,
  options = defaultOptions,
  children,
  ...otherProps
}: ChoiceInputProps) => (
  <Field
    label={label}
    roleContainer="radiogroup"
    {...otherProps}
    renderInput={({ inputClassName, id, errorId, ariaInvalid, ...props }) => (
      <>
        <Choice
          id={id}
          className={inputClassName}
          aria-describedby={errorId}
          aria-invalid={ariaInvalid}
          options={options}
          {...props}
        />
        {children}
      </>
    )}
  />
);

ChoiceInput.displayName = "ChoiceInput";

export { ChoiceInput };
