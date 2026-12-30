import "@axa-fr/canopee-css/distributeur/Title/Title.css";
import {
  type ComponentPropsWithRef,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";

import { Divider } from "../Divider/Divider";
import { getClassName } from "../utilities/helpers/getClassName";

type Headings = "h2" | "h3" | "h4";

type TitleProps = ComponentPropsWithRef<"h2"> & {
  heading?: Headings;
  contentLeft?: ReactElement;
  contentRight?: ReactNode;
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
  const componentClassName = getClassName({
    baseClassName: baseClass,
    className,
  });
  const hasContent = Boolean(contentLeft || contentRight || withDivider);

  return (
    <div className={`${baseClass}--container`}>
      <Heading className={componentClassName} {...otherProps}>
        {children}
      </Heading>
      {hasContent ? (
        <div className={`${baseClass}--content`}>
          {contentLeft ? (
            <div className={`${baseClass}__content-left`}>{contentLeft}</div>
          ) : null}
          {withDivider ? <Divider mode="horizontal" /> : null}
          {contentRight ? (
            <div className={`${baseClass}__content-right`}>{contentRight}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
Title.displayName = "Title";
