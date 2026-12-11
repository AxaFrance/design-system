import React from "react";
import { getClassName } from "../utilities/helpers/getClassName";

export type HeaderRestitutionProps = {
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Main title of the restitution, rendered in a `<h3>`.
   */
  title: React.ReactNode;
  /**
   * Subtitle displayed next to the title.
   */
  subtitle?: React.ReactNode;
  /**
   * Content displayed on the right side of the header.
   */
  rightTitle?: React.ReactNode;
};

export const HeaderRestitution = ({
  title,
  subtitle,
  rightTitle,
  className,
}: HeaderRestitutionProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-restitution__header",
    className,
  });
  return (
    <header className={componentClassName}>
      <div className="af-restitution__header-left">
        <h3 className="af-restitution__title">
          <span className="af-restitution__title-main">{title}</span>
          {subtitle ? (
            <span className="af-restitution__title-subtitle">{subtitle}</span>
          ) : null}
        </h3>
      </div>
      {rightTitle ? (
        <div className="af-restitution__header-right">
          <span className="af-restitution__title">{rightTitle}</span>
        </div>
      ) : null}
    </header>
  );
};
