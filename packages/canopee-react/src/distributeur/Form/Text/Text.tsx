import "@axa-fr/canopee-css/distributeur/Form/Text/Text.css";
import { type ComponentPropsWithRef } from "react";
import { getClassName } from "../../utilities/helpers/getClassName";

export type TextProps = ComponentPropsWithRef<"input"> & {
  /**
   * Whether the input has an infobulle, which adds a modifier class to the input.
   */
  hasInfobulle?: boolean;
};

const Text = ({
  className,
  required,
  hasInfobulle,
  ...otherProps
}: TextProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-form__input-text",
    modifiers: [hasInfobulle && "hasinfobulle"],
    className,
  });

  return (
    <input
      className={componentClassName}
      type="text"
      required={required}
      {...otherProps}
    />
  );
};

Text.displayName = "Text";

export { Text };
