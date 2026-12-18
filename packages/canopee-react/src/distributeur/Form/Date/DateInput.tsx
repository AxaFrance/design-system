import { type ComponentProps, type ReactNode } from "react";
import { type ConsumerFieldProps, Field } from "../core";
import { Date } from "./Date";

export type DateInputProps = ConsumerFieldProps &
  ComponentProps<typeof Date> & {
    /**
     * Help message displayed below the input.
     */
    helpMessage?: ReactNode;
  };

const DateInput = ({ children, ...otherProps }: DateInputProps) => (
  <Field
    {...otherProps}
    renderInput={({ id, inputClassName, ariaInvalid, errorId, ...props }) => (
      <>
        <Date
          id={id}
          className={inputClassName}
          aria-describedby={errorId}
          aria-invalid={ariaInvalid}
          {...props}
        />
        {children}
      </>
    )}
  />
);

DateInput.displayName = "DateInput";

export { DateInput };
