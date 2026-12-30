import type { DetailsHTMLAttributes, ReactNode } from "react";
import { getClassName } from "../utilities/helpers/getClassName";
import { Body } from "./Body";
import { Header } from "./Header";
import type { AccordionActions, AccordionVariant } from "./types";

export type CollapseProps = {
  /**
   * Unique identifier of the item, set as the id of its header (`<summary>`).
   */
  id: string;
  /**
   * Title of the item, displayed in the header.
   */
  title: ReactNode;
  /**
   * Content of the item, displayed when open.
   */
  children?: ReactNode;
  /**
   * Whether the item is open.
   */
  open?: boolean;
  /**
   * `name` of the `<details>` element: items sharing the same name are
   * mutually exclusive. Set by `Accordion` when `onlyOne` is true.
   */
  name?: string;
  /**
   * Callback called when the item is opened or closed.
   */
  onToggle?: DetailsHTMLAttributes<HTMLDetailsElement>["onToggle"];
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Up to two action buttons displayed in the header.
   */
  actions?: AccordionActions;
  /**
   * Visual variant of the item. Set by `Accordion` from its own `variant`.
   */
  variant?: AccordionVariant;
};

export const CollapseCard = ({
  children,
  name,
  title,
  id,
  open,
  onToggle,
  className,
  actions,
  variant,
}: CollapseProps) => {
  const headerId = id;

  const componentClassName = getClassName({
    baseClassName: "af-accordion__details",
    modifiers: open ? ["open"] : [],
    className,
  });

  return (
    <details
      open={open}
      name={name}
      className={componentClassName}
      onToggle={onToggle}
    >
      <Header id={headerId} actions={actions} variant={variant}>
        {title}
      </Header>
      <Body>{children}</Body>
    </details>
  );
};
