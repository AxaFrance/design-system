import "@axa-fr/canopee-css/distributeur/Form/Experimental/Input.css";
import { type ComponentPropsWithRef } from "react";
import { getClassName } from "../../utilities/helpers/getClassName";

export type InputProps = ComponentPropsWithRef<"input">;

const Input = ({ className, ...otherProps }: InputProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-input__input",
    className,
  });

  return <input className={componentClassName} {...otherProps} />;
};

Input.displayName = "Input";

export { Input };
