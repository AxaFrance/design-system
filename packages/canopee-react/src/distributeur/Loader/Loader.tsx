import "@axa-fr/canopee-css/distributeur/Loader/Loader.css";
import type { ReactNode } from "react";

import { getClassName } from "../utilities/helpers/getClassName";
import { ItemLoader, type ItemLoaderVariant } from "./ItemLoader";

const LOADER_CLASS_NAME = "af-loader";

export type LoaderProps = {
  /** Additional class name(s) to apply to the component. */
  className?: string;
  /** Text displayed below the loader icon. */
  text: string;
  /**
   * Display mode of the loader: `fullscreen` overlays the page, `content`
   * overlays its container and `inline` is displayed in the flow.
   * @default "fullscreen"
   */
  variant?: ItemLoaderVariant;
  /** Content rendered behind the loader (only with the `fullscreen` variant). */
  children?: ReactNode;
};

export const Loader = ({
  className,
  text,
  variant = "fullscreen",
  children,
}: LoaderProps) => {
  const loader = (
    <section
      role="status"
      className={getClassName({
        baseClassName: LOADER_CLASS_NAME,
        modifiers: [variant !== "inline" && variant],
        className,
      })}
    >
      <ItemLoader variant={variant} />
      <p className={`${LOADER_CLASS_NAME}__text`}>{text}</p>
    </section>
  );

  if (variant === "fullscreen" && children) {
    return (
      <>
        {children}
        {loader}
      </>
    );
  }

  return loader;
};
