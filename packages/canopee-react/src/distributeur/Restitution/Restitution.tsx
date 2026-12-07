import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

export type RestitutionProps = ComponentPropsWithoutRef<"dl"> & {
  /**
   * Label of the restituted value, rendered in a `<dt>`.
   */
  label: string;
  /**
   * Variant of the restitution. `"marge"` adds the `af-restitution__listdef--marge` class.
   */
  variant?: "marge";
};

export const Restitution = ({
  label,
  children = "-",
  className,
  variant,
}: PropsWithChildren<RestitutionProps>) => {
  const componentClassName = getClassName({
    baseClassName: "af-restitution__listdef",
    modifiers: [variant],
    className,
  });
  return (
    <dl className={componentClassName}>
      <dt className="af-restitution__listdef-item">
        <span className="af-restitution__text">{label}</span>
      </dt>
      <dd className="af-restitution__listdef-value">{children}</dd>
    </dl>
  );
};
