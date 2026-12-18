import { useId, type ComponentPropsWithRef } from "react";
import { Radio } from "../Radio";
import { useOptionsWithId, type Option } from "../core";

const defaultOptions = [
  { label: "Oui", value: true },
  { label: "Non", value: false },
];

export type ChoiceProps = Omit<
  ComponentPropsWithRef<typeof Radio>,
  "options" | "value"
> & {
  /**
   * Id of the choice field.
   */
  id: string;
  /**
   * Name of the radio inputs. If not provided, a unique name will be generated.
   */
  name?: string;
  /**
   * List of boolean options to display.
   * @default [{ label: "Oui", value: true }, { label: "Non", value: false }]
   */
  options?: Array<Omit<Option, "value"> & { value: boolean }>;
  /**
   * Value of the selected option.
   */
  value?: boolean | string;
};

const Choice = ({
  children,
  value,
  options = defaultOptions,
  name,
  ...otherProps
}: ChoiceProps) => {
  const choiceOptions = useOptionsWithId(
    options.map((o) => ({
      ...o,
      value: `${o.value}`,
    })),
  );

  const generatedId = useId();
  return (
    <Radio
      {...otherProps}
      mode="default"
      name={name ?? `choice_${generatedId}`}
      value={value?.toString()}
      options={choiceOptions}
    >
      {children}
    </Radio>
  );
};

Choice.displayName = "Choice";

export { Choice };
