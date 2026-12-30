import type { ComponentProps } from "react";
import classNames from "classnames";
import { Svg } from "../Svg";
import "@axa-fr/canopee-css/distributeur/Card/Card.css";

const DEFAULT_CLASS_NAME = "af-card";

export type CardProps = ComponentProps<"button"> & {
  /**
   * Orientation of the card content.
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal";
  /** icon url, for exemple from "@material-symbols" :
   *
   *  import villaIcon from "@material-symbols/svg-400/outlined/villa.svg"; */
  iconSrc?: string;
  /**
   * Applies the error style to the card.
   * @default false
   */
  error?: boolean;
  /**
   * Applies the active (selected) style to the card.
   * @default false
   */
  active?: boolean;
};

export const Card = ({
  children,
  className,
  iconSrc,
  orientation = "vertical",
  error = false,
  active = false,
  ...otherProps
}: CardProps) => (
  <button
    type="button"
    className={classNames(
      DEFAULT_CLASS_NAME,
      active && `${DEFAULT_CLASS_NAME}--active`,
      error && `${DEFAULT_CLASS_NAME}--error`,
      orientation === "horizontal" && `${DEFAULT_CLASS_NAME}--${orientation}`,
      className,
    )}
    {...otherProps}
  >
    {iconSrc ? <Svg src={iconSrc} /> : null}
    {children}
  </button>
);
