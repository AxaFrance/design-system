import classnames from "classnames";

import "@axa-fr/canopee-css/distributeur/Divider/Divider.css";
import type { ComponentProps } from "react";

export type DividerProps = ComponentProps<"hr"> & {
  /**
   * Orientation of the divider.
   * @default "horizontal"
   */
  mode?: "horizontal" | "vertical";
};

export const Divider = ({
  mode = "horizontal",
  className,
  ...props
}: DividerProps) => {
  const componentClassName = classnames(
    "af-divider",
    {
      "af-divider--horizontal": mode === "horizontal",
      "af-divider--vertical": mode === "vertical",
    },
    className,
  );

  return <hr className={componentClassName} {...props} />;
};
