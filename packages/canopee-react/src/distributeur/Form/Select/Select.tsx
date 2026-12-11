import { type ComponentProps, type PropsWithChildren } from "react";
import { SelectBase } from "./SelectBase";
import { SelectDefault } from "./SelectDefault";

export type SelectProps = PropsWithChildren<
  ComponentProps<typeof SelectDefault> & {
    /**
     * Display mode of the select: "default" adds a placeholder option, "base" renders a native select only.
     * @default "default"
     */
    mode?: "default" | "base";
  }
>;

const Select = ({ mode = "default", children, ...props }: SelectProps) => {
  if (mode === "default") {
    return <SelectDefault {...props}>{children}</SelectDefault>;
  }
  return <SelectBase {...props}>{children}</SelectBase>;
};

Select.displayName = "Select";

export { Select };
