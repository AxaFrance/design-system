import "@axa-fr/canopee-css/distributeur/Title/Title.css";
import {
  type ComponentPropsWithRef,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";

import { getClassName } from "../utilities/helpers/getClassName";

type Headings = "h2" | "h3" | "h4";

export type TitleProps = ComponentPropsWithRef<"h2"> & {
  /**
   * Heading level of the title.
   * @default "h2"
   */
  heading?: Headings;
  /** Element displayed inside the heading, right after the title text. */
  contentLeft?: ReactElement;
  /** Content displayed on the right side of the title, outside the heading. */
  contentRight?: ReactNode;
  /**
   * Displays a divider below the title.
   * @default true
   */
  withDivider?: boolean;
};

const baseClass = "af-title";

export const Title = ({
  className,
  children,
  heading: Heading = "h2",
  contentLeft,
  contentRight,
  withDivider = true,
  ...otherProps
}: PropsWithChildren<TitleProps>) => {
  const modifiers: string[] = [];
  if (!withDivider) {
    modifiers.push("without-divider");
  }

  const componentClassName = getClassName({
    baseClassName: baseClass,
    modifiers,
    className,
  });

  return (
    <div className={`${baseClass}--container`}>
      <Heading className={componentClassName} {...otherProps}>
        {children}
        {contentLeft}
      </Heading>
      {contentRight ? (
        <div className={`${baseClass}__content-right`}>{contentRight}</div>
      ) : null}
    </div>
  );
};
Title.displayName = "Title";
