import type { ReactNode } from "react";
import { SelectionCard } from "../SelectionCard";
import { CheckboxItem } from "./CheckboxItem";
import type { CheckboxTextProps } from "./CheckboxText";

export type CheckboxCardProps = CheckboxTextProps & {
  /**
   * The icon displayed in the card. Either a SVG source (string) or a React element.
   */
  icon?: ReactNode;
  /**
   * An optional element (e.g. a button or a link) displayed below the card.
   */
  action?: ReactNode;
  /**
   * The layout of the card content.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
};

export const CheckboxCard = ({
  id,
  label,
  icon,
  action,
  orientation = "horizontal",
  ...props
}: CheckboxCardProps) => (
  <SelectionCard
    id={id}
    label={label}
    icon={icon}
    action={action}
    orientation={orientation}
    baseClassName="af-checkbox-card"
    cardClassName="af-checkbox__card"
  >
    <CheckboxItem id={id} {...props} />
  </SelectionCard>
);
