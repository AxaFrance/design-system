import checkSvg from "@material-symbols/svg-400/outlined/check.svg";
import chevronSvg from "@material-symbols/svg-400/outlined/chevron_right.svg";
import type { AriaAttributes, ReactNode } from "react";
import { Svg } from "../../distributeur";
import { getClassName } from "../utilities/helpers/getClassName";

export type StepBaseProps = {
  /**
   * Unique identifier of the step, also used as React key.
   */
  id: string;
  /**
   * Title of the step.
   */
  title: string;
  /**
   * Content of the step, displayed between the check and chevron icons.
   */
  children?: ReactNode;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Label to add to the title as state indication (e.g. "in progress", "to come"...)
   * Will be wrapped in parentheses, next to the `title` in the `title` attribute of the <li> element.
   * @example
   * stateLabel="In progress"
   * title="Step 1"
   * => title attribute will be "Step 1 (In progress)"
   */
  stateLabel?: string;
  /**
   * Set to "step" on the current step.
   */
  "aria-current"?: AriaAttributes["aria-current"];
};

const StepBase = ({
  children,
  id,
  title,
  className,
  stateLabel,
  "aria-current": ariaCurrent,
}: StepBaseProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-steps-list-step",
    className,
  });

  const outputTitle = stateLabel ? `${title} (${stateLabel})` : title;
  return (
    <li
      key={id}
      className={componentClassName}
      title={outputTitle}
      aria-current={ariaCurrent}
    >
      <Svg src={checkSvg} />

      {children}

      <Svg src={chevronSvg} />
    </li>
  );
};

export { StepBase };
