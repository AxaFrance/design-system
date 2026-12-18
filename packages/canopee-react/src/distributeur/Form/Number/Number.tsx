import "@axa-fr/canopee-css/distributeur/Form/Text/Text.css";
import { type ComponentPropsWithRef, useId } from "react";
import { getClassName } from "../../utilities/helpers/getClassName";

export type NumberProps = Omit<ComponentPropsWithRef<"input">, "type"> & {};

const NumberComponent = ({
  id,
  className,
  required,
  ...otherProps
}: NumberProps) => {
  const inputUseId = useId();
  const inputId = id ?? inputUseId;
  const componentClassName = getClassName({
    baseClassName: "af-form__input-text",
    className,
  });
  return (
    <input
      className={componentClassName}
      id={inputId}
      type="number"
      required={required}
      {...otherProps}
    />
  );
};

NumberComponent.displayName = "Number";

export { NumberComponent as Number };
