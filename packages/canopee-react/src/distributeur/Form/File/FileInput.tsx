import "@axa-fr/canopee-css/distributeur/Form/File/File.css";
import { type ReactNode, useId } from "react";

import { type ConsumerFieldProps, Field } from "../core";
import { type CustomFile, File, type FileProps } from "./File";
import { FileTable, type FileTableProps } from "./FileTable";

export type FileInputProps = ConsumerFieldProps &
  FileProps &
  Pick<FileTableProps, "values" | "errors"> & {
    /**
     * Label of the browse button.
     */
    fileLabel?: string;
    /**
     * Help message displayed below the input.
     */
    helpMessage?: ReactNode;
  } & {
    /**
     * Additional class name(s) to apply to the table of files.
     */
    tableClassName?: string;
  };
const FileInput = ({
  values = [],
  id,
  name = "",
  onChange,
  label,
  errors,
  fileLabel,
  children,
  ...otherFileProps
}: FileInputProps) => {
  const onDeleteClick = (selectedId: string, selectInputId: string) => {
    const newValues = values.filter(
      (element: CustomFile) => element.id !== selectedId,
    );
    onChange({
      values: newValues,
      name,
      id: selectInputId,
      fileAction: "delete",
    });
  };
  const generatedId = useId();
  const actualId = id ?? generatedId;
  return (
    <Field
      label={label}
      labelPosition="top"
      id={actualId}
      fieldClassNameSuffix="file"
      {...otherFileProps}
      renderInput={({
        inputClassName: inputClassModifiers,
        id: inputId,
        ariaInvalid,
        errorId,
        ...inputProps
      }) => (
        <>
          <File
            id={inputId}
            name={name}
            onChange={onChange}
            className={inputClassModifiers}
            label={fileLabel}
            aria-describedby={errorId}
            aria-invalid={ariaInvalid}
            {...inputProps}
          />
          {children}
        </>
      )}
      appendChildren={
        <FileTable
          errors={errors}
          values={values}
          onClick={(selectedId) => onDeleteClick(selectedId, actualId)}
          className={otherFileProps.tableClassName}
        />
      }
    />
  );
};

export { FileInput };
