import classNames from "classnames";
import { type ComponentPropsWithRef } from "react";
import type { Option } from "../core";
import { RadioCardGroup } from "./RadioCardGroup";
import { RadioItem } from "./RadioItem";

export enum RadioModes {
  classic = "classic",
  default = "default",
  inline = "inline",
  cardRadio = "cardRadio",
}

export type RadioProps = {
  /**
   * List of options to display, one radio button per option.
   */
  options: Option[];
} & (
  | (Omit<ComponentPropsWithRef<typeof RadioItem>, "id" | "label"> & {
      /**
       * Display mode of the radio buttons, which determines their style.
       * @default "default"
       */
      mode?: "classic" | "default" | "inline";
    })
  | (ComponentPropsWithRef<typeof RadioCardGroup> & {
      /**
       * Display mode of the radio buttons, rendered as cards.
       */
      mode: "cardRadio";
    })
);

const getClassNameMode = (mode: RadioProps["mode"]) => {
  switch (mode) {
    case RadioModes.classic:
      return "af-form__radio";
    case RadioModes.inline:
      return "af-form__radio-inline";
    case RadioModes.cardRadio:
      return "af-form__radio-card";
    default:
      return "af-form__radio-custom";
  }
};

const Radio = ({
  options,
  value = "",
  children,
  disabled,
  ...otherProps
}: RadioProps) => {
  const { mode, ...onlyNecessaryProps } = otherProps;
  const classNameMode = getClassNameMode(mode ?? "default");

  if (mode === "cardRadio") {
    return (
      <RadioCardGroup
        {...onlyNecessaryProps}
        options={options}
        disabled={disabled}
        value={value}
      >
        {children}
      </RadioCardGroup>
    );
  }

  return (
    <>
      <div
        className={classNames("af-form__radio-group", [
          { "af-form__radio-group-classic": mode === RadioModes.classic },
        ])}
      >
        {options.map((option: Option) => (
          <RadioItem
            {...onlyNecessaryProps}
            key={option.value}
            isChecked={option.value === value}
            disabled={option.disabled || disabled}
            className={classNameMode}
            {...option}
          />
        ))}
      </div>
      {children}
    </>
  );
};

Radio.displayName = "EnhancedInputRadio";

export { Radio };
