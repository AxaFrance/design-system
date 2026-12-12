import type { ReactNode } from "react";
import { getClassName } from "../utilities/helpers/getClassName";

import "@axa-fr/canopee-css/distributeur/Loader/SquareLoader.css";

export type SquareLoaderProps = {
  /** Additional class name(s) to apply to the component. */
  className?: string;
  /**
   * Loading mode. Displays the loader with a default message, `none` hides it.
   * @default "none"
   */
  mode?: LoaderMode;
  /** Custom message displayed in the loader. Overrides the default message of the mode. */
  text?: string;
  /** Content covered by the loader. */
  children?: ReactNode;
  /** @deprecated Use `className` instead. */
  classModifier?: string;
};

export type LoaderMode =
  "none" | "get" | "post" | "delete" | "update" | "error";

const getText = (index: LoaderMode) => {
  switch (index) {
    case "get":
      return "Chargement en cours";
    case "post":
      return "Sauvegarde en cours";
    case "delete":
      return "Suppression en cours";
    case "update":
      return "Mise à jour en cours";
    case "error":
      return "Une erreur est survenue lors du chargement du composant";
    default:
      return "";
  }
};

/**
 * @deprecated Use `Loader` with `variant="fullscreen"` instead.
 */
export const SquareLoader = ({
  className,
  text,
  children,
  classModifier,
  mode = "none",
}: SquareLoaderProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-square-loader",
    modifiers: classModifier?.split(" "),
    className,
  });
  const message = text || getText(mode);
  const isLoaderVisible = mode !== "none";
  const isLoaderInError = mode === "error";

  return (
    <div className={componentClassName}>
      {children}
      {isLoaderVisible ? (
        <div className={`${componentClassName} af-square-loader-on`}>
          {isLoaderInError ? (
            <div
              className="af-spinner"
              role="alert"
              aria-live="assertive"
              aria-busy="false"
              aria-label={message}
            >
              <div className="af-spinner__caption">{message}</div>
            </div>
          ) : (
            <div
              className="af-spinner"
              role="alert"
              aria-live="assertive"
              aria-busy="true"
              aria-label={message}
            >
              <div className="af-spinner__animation" />
              <div className="af-spinner__caption">{message}</div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
