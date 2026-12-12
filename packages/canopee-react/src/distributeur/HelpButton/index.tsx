import "@axa-fr/canopee-css/distributeur/HelpButton/HelpButton.css";
import classNames from "classnames";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import info from "@material-symbols/svg-400/rounded/info_i-fill.svg";
import { Popover } from "../Popover";
import { getClassName } from "../utilities/helpers/getClassName";
import { Svg } from "../Svg";

export type HelpButtonProps = Omit<
  ComponentPropsWithoutRef<typeof Popover>,
  "popoverElement"
> & {
  /**
   * Content of the help button. Defaults to an "info" icon; when provided,
   * the default `triggerAriaLabel` ("Aide") is no longer applied.
   */
  helpButtonContent?: ReactNode;
  /**
   * Color variant of the help button. Use `inverse` on dark backgrounds.
   * @default "default"
   */
  variant?: "default" | "inverse";
};

export const HelpButton = ({
  className,
  children,
  mode = "click",
  placement = "right",
  variant = "default",
  helpButtonContent,
  triggerAriaLabel,
}: HelpButtonProps) => {
  // The default icon is decorative: the trigger is named by its aria-label
  const hasDefaultContent = helpButtonContent === undefined;
  const buttonClassName = classNames(
    "btn",
    getClassName({
      baseClassName: "af-btn--circle",
      modifiers: [variant === "inverse" && "inverse"],
      className,
    }),
  );

  return (
    <Popover
      className={classNames("af-help-button", className)}
      placement={placement}
      mode={mode}
      popoverElement={children}
      triggerAriaLabel={
        triggerAriaLabel ?? (hasDefaultContent ? "Aide" : undefined)
      }
    >
      <div className={buttonClassName}>
        {hasDefaultContent ? <Svg src={info} /> : helpButtonContent}
      </div>
    </Popover>
  );
};
