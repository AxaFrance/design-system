import type { ReactNode } from "react";
import { InputContainer } from "../InputContainer";
import { InputUnit } from "../InputUnit";
import { ItemMessage } from "../ItemMessage";
import { Legend } from "../Legend";
import type { InputBaseProps, LabelPosition } from "../types";
import { useInput } from "../useInput.hook";
import { type RadioButtonProps } from "./RadioButton";
import { type RadioCardProps } from "./RadioCard";
import { RadioGroup } from "./RadioGroup";
import { RadioInputOptions } from "./_radioInputOptions";

export type RadioInputPropsButtonVariant = InputBaseProps & {
  /**
   * The visual variant of the radios, rendered as buttons.
   * @default "button"
   */
  variant?: "button";
  /**
   * The radio options, each rendered as a `RadioButton`.
   */
  options: RadioButtonProps[];
  /**
   * Not rendered by the component.
   */
  children?: ReactNode;
};

export type RadioInputPropsCardVariant = InputBaseProps & {
  /**
   * The visual variant of the radios, rendered as cards.
   */
  variant: "card";
  /**
   * Whether to display an "Ajouter" card after the options.
   */
  showAddButton?: boolean;
  /**
   * The layout of the cards. When `vertical` and no `labelPosition` is set, the label is placed on top.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * Callback fired when the "Ajouter" card is clicked.
   */
  onAdd: () => void;
  /**
   * The radio options, each rendered as a `RadioCard`.
   */
  options: RadioCardProps[];
};

export type RadioInputProps =
  RadioInputPropsCardVariant | RadioInputPropsButtonVariant;

function getLabelPosition(
  labelPosition?: LabelPosition,
  orientation?: "horizontal" | "vertical" | undefined,
) {
  if (labelPosition) {
    return labelPosition;
  }

  if (orientation === "vertical") {
    return "topLeft";
  }

  return "centerLeft";
}

export const RadioInput = ({
  contentRight,
  id,
  labelPosition,
  inputClassName: inputClassNameProp,
  labelClassName: labelClassNameProp,
  helpMessage,
  containerClassName,
  required,
  label,
  errorMessage,
  ...props
}: RadioInputProps) => {
  const variant = props.variant || "button";

  const {
    describedBy,
    errorId,
    helperId,
    inputId,
    isContainerVertical,
    isInvalid,
    labelClassName,
  } = useInput({
    id,
    labelPosition: getLabelPosition(
      labelPosition,
      props.variant === "card" ? props.orientation : undefined,
    ),
    inputClassName: inputClassNameProp,
    labelClassName: labelClassNameProp,
    errorMessage,
    helpMessage,
  });
  const labelId = `${inputId}-label`;
  return (
    <InputContainer
      vertical={isContainerVertical}
      className={`${containerClassName} af-radio__input-container`}
      component="fieldset"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
    >
      <Legend id={labelId} required={required} className={labelClassName}>
        {label}
      </Legend>
      <RadioGroup
        variant={variant}
        className={inputClassNameProp}
        orientation={
          props.variant === "card"
            ? props.orientation || "horizontal"
            : undefined
        }
      >
        <RadioInputOptions
          inputId={inputId}
          isInvalid={isInvalid}
          describedBy={describedBy}
          {...props}
        />
      </RadioGroup>
      <InputUnit>{contentRight}</InputUnit>
      <ItemMessage id={helperId}>{helpMessage}</ItemMessage>
      <ItemMessage variant="error" id={errorId}>
        {errorMessage}
      </ItemMessage>
    </InputContainer>
  );
};
