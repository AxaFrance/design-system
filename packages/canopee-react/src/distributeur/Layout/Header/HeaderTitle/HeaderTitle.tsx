import "@axa-fr/canopee-css/distributeur/Action/Action.css";
import "@axa-fr/canopee-css/distributeur/Layout/Header/HeaderTitle/HeaderTitle.css";
import type { ReactNode } from "react";

import classNames from "classnames";
import { getClassName } from "../../../utilities";
import {
  AnchorNavBar,
  type AnchorNavBarItem,
} from "../AnchorNavBar/AnchorNavBar";

const defaultClassName = "af-title-bar";

export type HeaderTitleProps = {
  /**
   * Content displayed after the title, in the left section.
   */
  children?: ReactNode;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Whether the title bar sticks to the top of the page when scrolling.
   * @default true
   */
  isSticky?: boolean;
  /**
   * Content displayed before the title, in the left section.
   */
  contentLeft?: ReactNode;
  /**
   * Content displayed in the right section of the title bar.
   */
  contentRight?: ReactNode;
  /**
   * Subtitle displayed next to the title, inside the `<h1>`.
   */
  subtitle?: string;
  /**
   * Main title of the page, rendered in a `<h1>`.
   */
  title: string;
  /**
   * Callback called when the menu toggle (burger button) is clicked.
   * The toggle is only displayed when this prop is set.
   */
  toggleMenu?: () => void;
  /**
   * Whether the menu opened by the toggle is open, exposed by aria-expanded.
   * When set, the toggle also points to the NavBar ("mainmenu") with aria-controls.
   */
  isMenuOpen?: boolean;
  /**
   * Accessible name of the menu toggle
   * @default "Menu principal"
   */
  toggleMenuLabel?: string;
  /**
   * Items of the anchor navigation bar displayed under the title bar.
   * The anchor navigation bar is not displayed if empty.
   */
  anchorNavBarItems?: AnchorNavBarItem[];
  /**
   * Visually hidden text, in parentheses, after the name of the anchorNavBarItems
   * links that open in a new tab, "nouvelle fenêtre" by default.
   */
  newWindowLabel?: string;
};

const HeaderTitle = ({
  children,
  className,
  isSticky = true,
  contentLeft,
  contentRight,
  subtitle,
  title,
  toggleMenu,
  isMenuOpen,
  toggleMenuLabel = "Menu principal",
  anchorNavBarItems,
  newWindowLabel,
}: HeaderTitleProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    modifiers: [isSticky && "sticky"],
    className,
  });

  const isAnchorNavBarPresent =
    anchorNavBarItems && anchorNavBarItems.length > 0;

  return (
    <>
      <div className={classNames("af-container", componentClassName)}>
        {Boolean(toggleMenu) && (
          <div className="burger-container">
            <button
              type="button"
              className="btn af-btn--circle af-title-bar__mobile-menu"
              id="togglemenu"
              aria-controls={isMenuOpen === undefined ? undefined : "mainmenu"}
              aria-expanded={isMenuOpen}
              aria-label={toggleMenuLabel}
              onClick={toggleMenu}
            >
              <i
                aria-hidden="true"
                className="glyphicon glyphicon-menu-hamburger"
              />
            </button>
          </div>
        )}
        <div className={`${defaultClassName}__leftSection`}>
          {contentLeft}
          <h1 className={`${defaultClassName}__title`}>
            {title}
            {subtitle ? (
              <span className={`${defaultClassName}__subtitle`}>
                {subtitle}
              </span>
            ) : null}
          </h1>
          {children}
        </div>
        {contentRight ? (
          <div className={`${defaultClassName}__rightSection`}>
            {contentRight}
          </div>
        ) : null}
      </div>

      {isAnchorNavBarPresent ? (
        <AnchorNavBar
          items={anchorNavBarItems}
          newWindowLabel={newWindowLabel}
        />
      ) : null}
    </>
  );
};

export { HeaderTitle };
