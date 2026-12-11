import { type FormEvent, useEffect, useState } from "react";
import { TabsStateless, type TabsStatelessProps } from "./TabsStateless";

const DEFAULT_ACTIVE_INDEX = "0";

type Tabs = {
  /**
   * Callback called when a tab is selected, by click or keyboard navigation.
   */
  onChange?: (event: FormEvent<HTMLButtonElement>) => void;
  /**
   * Index of the active tab, as a string. Updating it changes the active tab.
   * @default "0"
   */
  activeIndex?: string;
};

export type TabsCoreProps = Tabs & Omit<TabsStatelessProps, "activeIndex">;

const TabsCore = ({
  activeIndex: activeIndexProp = DEFAULT_ACTIVE_INDEX,
  onChange,
  ...otherProps
}: TabsCoreProps) => {
  const [activeIndex, setActiveIndex] = useState<number>(
    Number(activeIndexProp),
  );

  // Allow to update activeIndex from props
  useEffect(() => {
    setActiveIndex(Number(activeIndexProp));
  }, [activeIndexProp]);

  return (
    <TabsStateless
      activeIndex={activeIndex}
      {...otherProps}
      onChange={(e, index) => {
        if (onChange) {
          onChange(e);
        }
        if (index >= 0) {
          setActiveIndex(index);
        }
      }}
    />
  );
};

export { TabsCore };
