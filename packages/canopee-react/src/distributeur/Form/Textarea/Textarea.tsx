import "@axa-fr/canopee-css/distributeur/Form/Textarea/Textarea.css";
import { type ComponentPropsWithRef, useId } from "react";

import { getClassName } from "../../utilities/helpers/getClassName";

export type TextareaProps = ComponentPropsWithRef<"textarea"> & {
  /**
   * Whether the textarea has an infobulle, which adds a modifier class to the textarea.
   */
  hasInfobulle?: boolean;
};

const Textarea = ({
  id,
  className,
  required,
  hasInfobulle,
  ...otherProps
}: TextareaProps) => {
  const inputUseId = useId();
  const inputId = id ?? inputUseId;
  const componentClassName = getClassName({
    baseClassName: "af-form__input-textarea",
    modifiers: [hasInfobulle && "hasinfobulle"],
    className,
  });

  return (
    <textarea
      {...otherProps}
      id={inputId}
      className={componentClassName}
      required={required}
    />
  );
};

Textarea.displayName = "Textarea";

export { Textarea };
