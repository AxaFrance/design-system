import "@axa-fr/canopee-css/distributeur/Form/MultiSelect/MultiSelect.css";
import { useId } from "react";
import Select, {
  type GroupBase,
  type MultiValue,
  type Options,
  type SingleValue,
} from "react-select";
import AsyncSelect, { type AsyncProps } from "react-select/async";
import { formatOptionLabel } from "./FormatOptionLabel";
import { noOptionsMessage } from "./NoOptionsMessage";
import { useMultiSelectStyle } from "./useMultiSelectStyle";
import { ValueContainer } from "./ValueContainer";

type Option = { value: string; label: string };
export type MultiSelectProps = Omit<
  AsyncProps<Option, true, GroupBase<Option>>,
  "value" | "isDisabled" | "onChange"
> & {
  /**
   * Callback fired when the selection changes, with `values` when `values` is provided, `value` otherwise.
   */
  onChange?: (data: onChangeProps) => void;
  /**
   * Values of the selected options. When provided, the component allows multiple selection.
   */
  values?: string[] | null;
  /**
   * Value of the selected option, used for single selection when `values` is not provided.
   */
  value?: string;
  /**
   * Whether the select is disabled.
   */
  disabled?: boolean;
  /**
   * Maximum number of selected options displayed, the other ones being summarized by a counter.
   */
  selectedLimit?: number;
  /**
   * Label displayed after the counter of hidden selected options.
   */
  selectedLimitLabel?: string;
};
type onChangeProps = {
  id: string;
  name: string;
  values?: string[];
  value?: string;
};

const MultiSelect = ({
  id,
  name,
  loadOptions,
  values,
  options,
  value,
  onChange,
  onBlur,
  placeholder = "- Sélectionner -",
  className = "react-select",
  disabled,
  loadingMessage = () => "Chargement...",
  isMulti,
  selectedLimit,
  selectedLimitLabel,
  ...otherProps
}: MultiSelectProps) => {
  const { styles } = useMultiSelectStyle();
  const generatedId = useId();
  const inputId = id || generatedId;

  const handleOnChange = (
    newValue: SingleValue<Option> | MultiValue<Option>,
  ) => {
    if (!onChange) return;

    let onChangeProps: onChangeProps = {
      name: name ?? "",
      id: inputId,
    };

    if (values) {
      onChangeProps = {
        ...onChangeProps,
        values: ((newValue as Option[]) || []).map((v) => v.value),
      };
    } else {
      onChangeProps = {
        ...onChangeProps,
        value: (newValue as Option)?.value,
      };
    }

    onChange(onChangeProps);
  };

  const commonProps = {
    inputId,
    name,
    onChange: handleOnChange,
    onBlur,
    placeholder,
    className,
    isDisabled: disabled,
    options,
    valueKey: "value",
    labelKey: "label",
    styles,
    isMulti,
    noOptionsMessage,
    isClearable: true,
    hideSelectedOptions: false,
    components: { ValueContainer },
    closeMenuOnSelect: !values,
    ...otherProps,
  };

  if (values) {
    const newValues = (options as Options<Option>).filter((opt) =>
      values.includes(opt.value),
    );

    const commonValuesProps = {
      ...commonProps,
      value: newValues,
      formatOptionLabel,
      selectedLimit,
      selectedLimitLabel,
    };

    return loadOptions ? (
      <AsyncSelect
        {...commonValuesProps}
        loadOptions={loadOptions}
        loadingMessage={loadingMessage}
        isMulti
      />
    ) : (
      <Select {...commonValuesProps} isMulti />
    );
  }
  const newValue = (options as Options<Option>).find((o) => o.value === value);

  const commonValueProps = {
    ...commonProps,
    multi: false,
    value: newValue,
  };

  return loadOptions ? (
    <AsyncSelect
      {...commonValueProps}
      loadOptions={loadOptions}
      loadingMessage={loadingMessage}
    />
  ) : (
    <Select {...commonValueProps} />
  );
};

export { MultiSelect, type Option };
