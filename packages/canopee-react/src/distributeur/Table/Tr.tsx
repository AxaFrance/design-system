import { type ComponentPropsWithoutRef } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

export type TrProps = ComponentPropsWithoutRef<"tr"> & {};

const Tr = ({ children, id, className, ...otherProps }: TrProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-table__tr",
    className,
  });
  return (
    <tr className={componentClassName} key={id} {...otherProps}>
      {children}
    </tr>
  );
};

export { Tr };
