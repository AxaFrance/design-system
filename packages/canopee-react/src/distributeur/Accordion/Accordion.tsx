import "@axa-fr/canopee-css/distributeur/Accordion/Accordion.css";
import React, { useId } from "react";
import { getClassName } from "../utilities/helpers/getClassName";
import { CollapseCard, type CollapseProps } from "./CollapseCard";
import type { AccordionVariant, TDefaultProps } from "./types";

const defaultClassName = "af-accordion";

export type AccordionProps = Partial<TDefaultProps> & {
  /**
   * When true, only one item can be open at a time (native `<details name>` grouping).
   * @default false
   */
  onlyOne?: boolean;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Visual variant of the accordion, also applied to each `CollapseCard`.
   * @default "default"
   */
  variant?: AccordionVariant;
  /**
   * Items of the accordion, as `CollapseCard` elements.
   */
  children:
    React.ReactElement<CollapseProps>[] | React.ReactElement<CollapseProps>;
};

const Accordion = ({
  className,
  variant = "default",
  children,
  onlyOne = false,
}: AccordionProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    modifiers: [variant !== "default" && variant],
    className,
  });

  const id = useId();
  const childrenArray = Array.isArray(children) ? children : [children];
  return (
    <div className={componentClassName}>
      {childrenArray.map((child) => (
        <CollapseCard
          {...child.props}
          name={onlyOne ? id : undefined}
          key={child.props.id}
          variant={variant}
        >
          {child.props.children}
        </CollapseCard>
      ))}
    </div>
  );
};

export { Accordion };
