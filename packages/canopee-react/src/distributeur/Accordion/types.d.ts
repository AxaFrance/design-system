export type TDefaultProps = {
  onlyOne: boolean;
  className: string;
};

export type AccordionAction = {
  /** Unique React key of the action. */
  key: string;
  /** Label of the action button. */
  label: string;
  /** Icon source displayed before the label. */
  leftIcon?: ReactNode;
  /** Icon source displayed after the label. */
  rightIcon?: ReactNode;
  /** Callback called when the action button is clicked. */
  onClick: () => void;
};

export type AccordionActions = readonly [AccordionAction, AccordionAction?];

export type AccordionVariant = "white" | "light" | "default";
