import "@axa-fr/canopee-css/distributeur/Form/MultiSelect/MultiSelect.css";

import { type ComponentProps } from "react";
import { type ConsumerFieldProps, Field } from "../core";
import { MultiSelect } from "./MultiSelect";

export type MultiSelectInputProps = ConsumerFieldProps &
  ComponentProps<typeof MultiSelect>;

const MultiSelectInput = ({
  label,
  children,
  ...multiSelectProps
}: MultiSelectInputProps) => {
  return (
    <Field
      label={label}
      {...multiSelectProps}
      fieldClassNameSuffix="select"
      renderInput={({ id, ariaInvalid, errorId, ...props }) => {
        return (
          <>
            <MultiSelect
              id={id}
              aria-invalid={ariaInvalid}
              aria-describedby={errorId}
              {...props}
            />
            {children}
          </>
        );
      }}
    />
  );
};

export { MultiSelectInput };
