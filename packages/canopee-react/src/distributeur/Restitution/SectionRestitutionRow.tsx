import type { PropsWithChildren } from "react";
import { getClassName } from "../utilities/helpers/getClassName";
import { SectionRestitutionTitle } from "./SectionRestitutionTitle";

const DEFAULT_CLASSNAME = "af-restitution__content-row";

export type SectionRestitutionRowProps = {
  /**
   * Title of the row, displayed with `SectionRestitutionTitle`.
   */
  title?: React.ReactNode;
  /**
   * Class name(s) of the container wrapping the children.
   * @default "row af-restitution__content-left"
   */
  classNameContainer?: string;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
};

export const SectionRestitutionRow = ({
  title,
  className,
  classNameContainer = "row af-restitution__content-left",
  children,
}: PropsWithChildren<SectionRestitutionRowProps>) => {
  const componentClassName = getClassName({
    baseClassName: DEFAULT_CLASSNAME,
    className,
  });

  return (
    <div className={componentClassName}>
      {title ? <SectionRestitutionTitle title={title} /> : null}
      <div className={classNameContainer}>{children}</div>
    </div>
  );
};
