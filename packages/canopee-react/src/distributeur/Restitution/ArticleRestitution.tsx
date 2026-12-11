import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

export type ArticleRestitutionProps = ComponentPropsWithoutRef<"article"> & {};

export const ArticleRestitution = ({
  children,
  className,
  ...otherProps
}: PropsWithChildren<ArticleRestitutionProps>) => {
  const componentClassName = getClassName({
    baseClassName: "af-restitution",
    className,
  });
  return (
    <article className={componentClassName} {...otherProps}>
      {children}
    </article>
  );
};
