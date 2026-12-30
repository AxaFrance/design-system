import type { ReactNode } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

const defaultClassName = "af-steps-new";

export type StepsProps = {
  /**
   * Steps to display (e.g. `Step`).
   */
  children: ReactNode;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
};
const Steps = ({ children, className }: StepsProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });

  return (
    <div className={componentClassName}>
      <ol className="af-steps-list">{children}</ol>
    </div>
  );
};

export { Steps };
