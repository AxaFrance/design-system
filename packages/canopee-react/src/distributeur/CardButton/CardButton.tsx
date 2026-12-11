import type { ReactNode } from "react";
import { BaseCard, type BaseCardProps } from "../Card/BaseCard";
import "@axa-fr/canopee-css/distributeur/CardButton/CardButton.css";
import { getClassName } from "../utilities/helpers/getClassName";

type CardButtonOwnProps = {
  /** Additional class name(s) to apply to the component. */
  className?: string;
  /**
   * Content of the card.
   * @default "Card Button"
   */
  children?: ReactNode;
  /**
   * Icon displayed before the content.
   * @default null
   */
  icon?: ReactNode;
  /**
   * Orientation of the card content.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
};

type CardButtonAsButtonProps = CardButtonOwnProps &
  Omit<
    Extract<BaseCardProps, { component?: "button" }>,
    "className" | "children"
  >;

type CardButtonAsLabelProps = CardButtonOwnProps &
  Omit<
    Extract<BaseCardProps, { component: "label" }>,
    "className" | "children"
  >;

export type CardButtonProps = CardButtonAsButtonProps | CardButtonAsLabelProps;

export const CardButton = ({
  className,
  children = "Card Button",
  icon = null,
  orientation = "horizontal",
  ...props
}: CardButtonProps) => {
  const finalClassName = getClassName({
    baseClassName: "af-card-button",
    className,
    modifiers: [orientation],
  });

  return (
    <BaseCard className={finalClassName} {...props}>
      {icon}
      {children}
    </BaseCard>
  );
};
