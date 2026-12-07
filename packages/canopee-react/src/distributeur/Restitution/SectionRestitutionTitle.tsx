import { getClassName } from "../utilities/helpers/getClassName";

export type SectionRestitutionTitleProps = {
  /**
   * Title of the section, rendered in a `<h4>`.
   */
  title: React.ReactNode;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
};

export const SectionRestitutionTitle = ({
  title,
  className,
}: SectionRestitutionTitleProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-restitution__content-title",
    className,
  });
  return <h4 className={componentClassName}>{title}</h4>;
};
