import type { Placement } from "@floating-ui/react";
import React from "react";
import type { PopoverModes } from "./Popover.types";
import { PopoverClick } from "./PopoverClick";
import { PopoverOver } from "./PopoverOver";

export type PopoverProps = {
  /**
   * Additional class name(s) to apply to the popover container.
   */
  className?: string;
  /**
   * Placement of the popover relative to its trigger.
   * @default "top"
   */
  placement?: Placement;
  /**
   * Interaction opening the popover: "click" or "hover" (also opens on focus).
   * @default "click"
   */
  mode: PopoverModes;
  /**
   * Content of the popover.
   */
  popoverElement: React.ReactNode;
  /**
   * Trigger of the popover.
   */
  children: React.ReactNode;
  /** Accessible name of the trigger, when its content does not give one */
  triggerAriaLabel?: string;
};

const Popover = ({
  children,
  placement = "top",
  className,
  mode = "click",
  popoverElement: content,
  triggerAriaLabel,
}: PopoverProps) => {
  const Component = mode === "click" ? PopoverClick : PopoverOver;
  return (
    <Component
      className={className}
      placement={placement}
      element={content}
      triggerAriaLabel={triggerAriaLabel}
    >
      {children}
    </Component>
  );
};

export { Popover };
