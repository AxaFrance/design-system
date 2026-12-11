import type { ComponentProps, ReactNode } from "react";
import { ExperimentalRestitutionLabel } from "./ExperimentalRestitutionLabel";
import { ExperimentalRestitutionValue } from "./ExperimentalRestitutionValue";

export type ExperimentalRestitutionLabelValueProps = {
  /**
   * The label of the item, rendered in a `dt` element.
   */
  label: ReactNode;
  /**
   * The value of the item, rendered in a `dd` element.
   */
  value: ReactNode;
  /**
   * Additional props passed to the label `dt` element.
   */
  labelProps?: ComponentProps<"dt">;
  /**
   * Additional props passed to the value `dd` element.
   */
  valueProps?: ComponentProps<"dd">;
};

export const ExperimentalRestitutionLabelValue = ({
  label,
  value,
  labelProps,
  valueProps,
}: ExperimentalRestitutionLabelValueProps) => (
  <>
    <ExperimentalRestitutionLabel {...labelProps}>
      {label}
    </ExperimentalRestitutionLabel>
    <ExperimentalRestitutionValue {...valueProps}>
      {value}
    </ExperimentalRestitutionValue>
  </>
);
