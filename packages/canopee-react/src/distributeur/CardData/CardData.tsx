import classNames from "classnames";
import React, { type PropsWithChildren } from "react";
import { CardDataHeader } from "./CardDataHeader";

import "@axa-fr/canopee-css/distributeur/CardData/CardData.css";

export type CardDataVariant =
  | "error"
  | "warning"
  | "information"
  | "success"
  | "default"
  | "dark"
  | "gray"
  | "purple";

export type CardDataProps = {
  /** Title displayed in the card header. */
  title: React.ReactNode;
  /** Subtitle displayed below the title. */
  subTitle?: React.ReactNode;
  /** Description displayed below the title and subtitle. */
  description?: React.ReactNode;
  /** Source (URL) of the SVG icon displayed in the card header. */
  icon: string;
  /**
   * Color variant of the header icon.
   * @default "default"
   */
  variant?: CardDataVariant;
  /**
   * Lets the content take all the available size instead of the default content size.
   * @default false
   */
  contentFitAllSize?: boolean;
  /** Content displayed on the right side of the card header. */
  contentRight?: React.ReactNode;
  /**
   * Displays a divider between the header and the content.
   * @default true
   */
  withDivider?: boolean;
};

const defaultClassName = "af-card-data";

export const CardData = ({
  title,
  subTitle,
  description,
  icon,
  variant = "default",
  contentFitAllSize = false,
  contentRight,
  children,
  withDivider = true,
}: PropsWithChildren<CardDataProps>) => (
  <div className={defaultClassName}>
    <CardDataHeader
      title={title}
      subTitle={subTitle}
      description={description}
      icon={icon}
      variant={variant}
      contentRight={contentRight}
      withDivider={withDivider}
    />
    <section
      className={classNames(
        { [`${defaultClassName}-content--max-size`]: contentFitAllSize },
        { [`${defaultClassName}-content`]: !contentFitAllSize },
      )}
    >
      {children}
    </section>
  </div>
);
