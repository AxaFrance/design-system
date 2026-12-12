import { type ReactNode } from "react";
import { SelectionCard } from "../SelectionCard";
import { RadioItem, type RadioItemProps } from "./RadioItem";

export type RadioCardProps = {
  /**
   * The text displayed in the card.
   */
  label?: string;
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
  /**
   * The name of the radio input. Radios sharing the same name belong to the same group.
   */
  name: string;
} & RadioItemProps;

export const RadioCard = ({
  id,
  icon,
  label,
  action,
  orientation = "horizontal",
  ...props
}: RadioCardProps) => (
  <SelectionCard
    id={id}
    label={label}
    icon={icon}
    action={action}
    orientation={orientation}
    baseClassName="af-radiocard"
    cardClassName="af-radio__card"
  >
    <RadioItem id={id} {...props} />
  </SelectionCard>
);
