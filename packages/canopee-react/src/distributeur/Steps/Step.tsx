import { StepCurrent } from "./StepCurrent";
import { StepDisabled } from "./StepDisabled";
import { StepLink, type StepLinkProps } from "./StepLink";
import type { StepMode } from "./types";

export type StepProps = Omit<StepLinkProps, "href"> & {
  /**
   * URL of the step link, only used in "link" mode.
   * @default "#"
   */
  href?: string;
  /**
   * Mode of the step: "link" (completed step, clickable), "active" (current step)
   * or "disabled" (step to come).
   * @default "link"
   */
  mode?: StepMode;
};

const Step = ({
  number,
  id,
  title,
  href,
  onClick,
  mode = "link",
  className,
  stateLabel,
}: StepProps) => {
  switch (mode) {
    case "link":
      return (
        <StepLink
          id={id}
          href={href ?? "#"}
          number={number}
          className={className}
          title={title}
          onClick={onClick}
          stateLabel={stateLabel || "complété"}
        />
      );
    case "active":
      return (
        <StepCurrent
          id={id}
          title={title}
          className={className}
          number={number}
          stateLabel={stateLabel || "en cours"}
        />
      );
    default:
      return (
        <StepDisabled
          id={id}
          title={title}
          className={className}
          number={number}
          stateLabel={stateLabel || "à venir"}
        />
      );
  }
};

export { Step };
