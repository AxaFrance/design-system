import "@axa-fr/canopee-css/distributeur/Tabs/Tabs.css";
import type { ReactNode } from "react";

export type TabProps = {
  /**
   * Title of the tab, displayed in the tab button.
   */
  title: ReactNode;
  /**
   * Content of the tab panel.
   */
  children?: ReactNode;
  /**
   * Class name(s) of the tab. Currently not applied to the rendered elements.
   */
  className?: string;
};

const Tab = () => null;

export { Tab };
