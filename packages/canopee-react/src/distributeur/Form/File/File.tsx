import { useId } from "react";
import {
  type DropzoneInputProps,
  type DropzoneOptions,
  type FileRejection,
  useDropzone,
} from "react-dropzone";
import { Button } from "../../Button/Button";
import { getClassName } from "../../utilities/helpers/getClassName";
import type { FileActions } from "./constants";

type Dropzone = DropzoneInputProps & DropzoneOptions;
export type FileProps = Omit<Dropzone, "onDrop" | "onChange"> & {
  /**
   * Label of the browse button.
   * @default "Parcourir"
   */
  label?: string;
  /**
   * Name of the glyphicon displayed in the browse button.
   * @default "open"
   */
  icon?: string;
  /**
   * Callback fired when files are dropped or selected, with the accepted files and the rejected ones.
   */
  onChange: (data: onChangeProps) => void;
};

export type FilePreview = File & { preview: string };

export type CustomFile<T = FilePreview> = {
  id: string;
  file: T;
};
type onChangeProps = {
  id?: string;
  name?: string;
  fileAction?: FileActions;
  values: CustomFile[];
  errors?: CustomFile<FileRejection>[];
};

const File = ({
  className,
  id,
  name,
  disabled,
  onChange,
  multiple = true,
  maxSize = 20000000,
  minSize = 0,
  accept,
  readOnly,
  placeholder = "Glissez/déposez vos fichiers",
  label = "Parcourir",
  icon = "open",
  ...otherProps
}: FileProps) => {
  const valueId = useId();
  const errorsId = useId();

  const handleOnChange = <T extends File>(
    acceptedFiles: T[],
    rejectedFiles: FileRejection[],
  ) => {
    if (!onChange) return;

    const values = acceptedFiles.map((file) => ({
      id: valueId,
      file: {
        ...file,
        lastModified: file.lastModified,
        name: file.name,
        type: file.type,
        size: file.size,
        stream: file.stream,
        arrayBuffer: file.arrayBuffer,
        slice: file.slice,
        text: file.text,
        preview: URL.createObjectURL(file),
      },
    }));
    const errors = rejectedFiles.map((error) => ({
      id: errorsId,
      file: {
        errors: error.errors,
        file: {
          ...error.file,
          lastModified: error.file.lastModified,
          name: error.file.name,
          type: error.file.type,
          size: error.file.size,
        } as File,
      },
    }));

    const onChangeProps: onChangeProps = {
      values,
      errors,
      name,
      fileAction: "add",
      id,
    };

    onChange(onChangeProps);
  };

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop: handleOnChange,
    minSize,
    maxSize,
    multiple,
    accept,
    disabled,
  });

  const componentClassName = getClassName({
    baseClassName: "af-form__file-input",
    className,
  });

  return (
    <div className={componentClassName}>
      <div {...getRootProps({ className: "drop-box" })}>
        <input {...getInputProps({ id, name, readOnly, ...otherProps })} />
        <div>{placeholder}</div>
      </div>
      <Button
        className="af-btn--file"
        leftIcon={
          <i className={`glyphicon glyphicon-${icon}`} aria-hidden="true" />
        }
        onClick={open}
        disabled={disabled}
      >
        {label}
      </Button>
    </div>
  );
};

export { File };
