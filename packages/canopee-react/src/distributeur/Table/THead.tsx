import type { ComponentPropsWithoutRef } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

export type THeadProps = ComponentPropsWithoutRef<"thead"> & {};

const THead = ({ children, className, ...otherProps }: THeadProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-table__thead",
    className,
  });
  return (
    <thead className={componentClassName} {...otherProps}>
      {children}
    </thead>
  );
};

export { THead };
