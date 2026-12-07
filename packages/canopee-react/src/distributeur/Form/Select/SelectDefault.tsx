import { type ComponentPropsWithRef, useId, useState } from "react";
import { SelectBase } from "./SelectBase";

type Props = ComponentPropsWithRef<typeof SelectBase> & {
  /**
   * Whether to keep the placeholder option after a change when the select is required.
   * @default false
   */
  forceDisplayPlaceholder?: boolean;
  /**
   * Label of the empty option displayed when the select is not required or has no value yet.
   * @default "- Select -"
   */
  placeholder?: string;
  /**
   * Options of the select.
   */
  children?: React.ReactNode;
};

const SelectDefault = ({
  onChange,
  forceDisplayPlaceholder = false,
  value,
  defaultValue,
  required,
  placeholder = "- Select -",
  id,
  children,
  ...otherProps
}: Props) => {
  const [hasHandleChangeOnce, setHasHandleChangeOnce] = useState(false);
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const childrenWithDefault = (
    <>
      {(!required || !(hasHandleChangeOnce || defaultValue || value)) && (
        <option value="">{placeholder}</option>
      )}
      {children}
    </>
  );

  return (
    <SelectBase
      {...otherProps}
      id={inputId}
      value={value}
      defaultValue={defaultValue}
      required={required}
      onChange={(e) => {
        if (onChange) {
          onChange(e);
        }
        setHasHandleChangeOnce(!forceDisplayPlaceholder);
      }}
    >
      {childrenWithDefault}
    </SelectBase>
  );
};

SelectDefault.displayName = "SelectDefault";

export { SelectDefault };
