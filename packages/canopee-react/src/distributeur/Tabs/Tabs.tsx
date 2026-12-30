import React from "react";
import { Tab, type TabProps } from "./components/Tab";
import { TabsCore, type TabsCoreProps } from "./components/TabsCore";

export type TabsProps = TabsCoreProps;
export type { TabProps };

type TTabs = React.ComponentType<TabsProps> & {
  Tab: React.ComponentType<TabProps>;
};

const Tabs: TTabs = (props: TabsProps) => <TabsCore {...props} />;

Tabs.Tab = Tab;
export { Tabs };
