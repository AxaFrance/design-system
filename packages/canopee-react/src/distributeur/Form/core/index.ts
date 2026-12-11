import type { ReactNode } from "react";

export { Field } from "./Field";
export type { ConsumerFieldProps, FieldProps } from "./Field";
export { FieldError, type FieldErrorProps } from "./FieldError";
export { FormClassManager } from "./FormClassManager";
export { HelpMessage, type HelpMessageProps } from "./HelpMessage";
export { InputList } from "./InputList";
export { MessageTypes } from "./MessageTypes";

export { getFirstId } from "./getFirstId";
export { getOptionClassName } from "./getOptionClassName";
export { useOptionsWithId } from "./useOptionsWithId";

export type Option = {
  id?: string;
  icon?: ReactNode;
  label: ReactNode;
  value: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

type BaseFormEvent = {
  id: string;
  name: string;
};
export type FormEvent =
  | (BaseFormEvent & {
      value: string;
    })
  | (BaseFormEvent & {
      values: string[];
    });
