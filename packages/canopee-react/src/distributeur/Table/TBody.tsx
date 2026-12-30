import type { ComponentPropsWithoutRef } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

export type TBodyProps = ComponentPropsWithoutRef<"tbody">;

const TBody = ({ children, className, ...otherProps }: TBodyProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-table__body",
    className,
  });
  return (
    <tbody className={componentClassName} {...otherProps}>
      {children}
    </tbody>
  );
};

export { TBody };
