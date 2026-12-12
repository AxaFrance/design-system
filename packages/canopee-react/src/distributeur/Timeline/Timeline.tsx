import classNames from "classnames";

import "@axa-fr/canopee-css/distributeur/Timeline/Timeline.css";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { getTimelineItemKey } from "./Timeline.helpers";
import { TimelineDetails } from "./TimelineDetails";
import { TimelineCircle } from "./TimelineCircle";

type TimelineBaseItem = {
  /** Main content of the timeline item. */
  header: ReactNode;
  /** Date of the item. An item without date or with a future date is shown as upcoming. */
  date?: Date;
};

export type TimelineItem = TimelineBaseItem & {
  /** Additional content displayed below the header. */
  details: ReactNode;
};

export type TimelineItemWithoutDetails = TimelineBaseItem & {
  /** Not displayed with the `withoutDetails` variant. */
  details?: ReactNode;
};

export type TimelineListItem = TimelineItem | TimelineItemWithoutDetails;

export type TimelineVariants = "default" | "withoutDetails";

type TimelineBaseProps = Omit<ComponentPropsWithoutRef<"ol">, "children">;

type TimelineDefaultProps = TimelineBaseProps & {
  /** Items of the timeline, in display order. */
  items: TimelineItem[];
  /**
   * Displays the date, header and details of each item.
   * @default "default"
   */
  variant?: "default";
};

type TimelineWithoutDetailsProps = TimelineBaseProps & {
  /** Items of the timeline, in display order. */
  items: TimelineItemWithoutDetails[];
  /** Displays only the header of each item, without details nor formatted date. */
  variant: "withoutDetails";
};

export type TimelineProps = TimelineDefaultProps | TimelineWithoutDetailsProps;

export const Timeline = ({
  items,
  variant = "default",
  className,
  ...otherProps
}: TimelineProps) => {
  const isWithoutDetails = variant === "withoutDetails";

  return (
    <ol
      className={classNames(
        "af-timeline",
        {
          "af-timeline--single-item": items.length === 1,
          "af-timeline--without-details": isWithoutDetails,
        },
        className,
      )}
      {...otherProps}
    >
      {items.map((item: TimelineListItem) => (
        <li className="af-timeline__item" key={getTimelineItemKey(item)}>
          {isWithoutDetails ? (
            <div className="af-timeline__without-details">
              <TimelineCircle date={item.date} />
              <div className="af-timeline__without-details-content">
                {item.header}
              </div>
            </div>
          ) : (
            <TimelineDetails
              date={item.date}
              details={(item as TimelineItem).details}
              header={item.header}
            />
          )}
        </li>
      ))}
    </ol>
  );
};
