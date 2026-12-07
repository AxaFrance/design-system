import "@axa-fr/canopee-css/distributeur/Form/Experimental/InputUnit.css";

import type { PropsWithChildren } from "react";

export type InputUnitProps = PropsWithChildren;

export const InputUnit = ({ children }: InputUnitProps) =>
  children ? <span className="af-input__unit">{children}</span> : null;
