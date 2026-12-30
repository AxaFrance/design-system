import "@axa-fr/canopee-css/distributeur/Layout/Header/Header.css";
import classNames from "classnames";
import { type ReactNode } from "react";
import { getClassName } from "../../utilities/helpers/getClassName";

const defaultClassName = "af-header";

export type HeaderProps = {
  /**
   * Content of the header (e.g. `Name`, `Infos`, `User`).
   */
  children: ReactNode;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
};

const Header = ({ className, children }: HeaderProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });

  return (
    <div className={classNames("af-container", componentClassName)}>
      <header className={`${defaultClassName}__content`} role="banner">
        {children}
      </header>
    </div>
  );
};

export { Header };
