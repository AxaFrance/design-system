import type { ComponentPropsWithoutRef } from "react";

export type RestitutionListProps = ComponentPropsWithoutRef<"ul"> & {
  /**
   * Values displayed as list items.
   */
  values: string[];
};

export const RestitutionList = ({ values, ...props }: RestitutionListProps) => {
  return (
    <ul className="af-restitution__listul" {...props}>
      {values.map((value: string) => (
        <li key={value} className="af-restitution__listul-item">
          {value}
        </li>
      ))}
    </ul>
  );
};
