import "@axa-fr/canopee-css/distributeur/Form/Date/Date.css";
import { type ComponentPropsWithRef } from "react";
import { formatDateInputValue } from "../../utilities/helpers/date";
import { getClassName } from "../../utilities/helpers/getClassName";

export type DateProps = Omit<ComponentPropsWithRef<"input">, "value"> & {
  /**
   * Initial value of the date input (uncontrolled), formatted to the expected input format.
   */
  defaultValue?: Date | string;
  /**
   * Value of the date input (controlled), formatted to the expected input format.
   */
  value?: Date | string;
  /**
   * Whether the input has an infobulle, which adds a modifier class to the input.
   */
  hasInfobulle?: boolean;
};

const Date = ({
  className,
  defaultValue,
  value,
  hasInfobulle,
  ...otherProps
}: DateProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-form__input-date",
    modifiers: [hasInfobulle && "hasinfobulle"],
    className,
  });

  return (
    <input
      className={`${componentClassName} af-form__input-text`}
      type="date"
      defaultValue={formatDateInputValue(defaultValue)}
      value={formatDateInputValue(value)}
      {...otherProps}
    />
  );
};

Date.displayName = "Date";

export { Date };
