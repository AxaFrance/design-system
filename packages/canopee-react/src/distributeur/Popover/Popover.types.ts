import type { Placement } from "@floating-ui/react";

export type PopoverModes = "hover" | "click";

export type PopoverModeProps = {
  className?: string;
  size?: "small";
  placement?: Placement;
  children?: React.ReactNode;
  element: React.ReactNode;
  triggerAriaLabel?: string;
};
