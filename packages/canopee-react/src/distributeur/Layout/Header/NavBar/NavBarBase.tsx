import classNames from "classnames";
import type { FocusEvent, MouseEvent, ReactNode } from "react";
import { getClassName } from "../../../utilities/helpers/getClassName";
import { isHandledKey } from "./NavBar.helpers";

const defaultClassName = "af-nav-container";

export type NavBarBaseProps = {
  /**
   * Whether the menu is open (mobile drawer).
   */
  isVisible: boolean;
  /**
   * Id of the menu list, referenced by the close buttons with `aria-controls`.
   * @default "mainmenu"
   */
  id?: string;
  /**
   * Suffix of the ids of the close buttons (`open-{toggleMenuId}` and `close-{toggleMenuId}`).
   * @default "togglemenu"
   */
  toggleMenuId?: string;
  /**
   * Whether the menu list has the focus, adds the `af-nav__list--focused` class.
   */
  isMenuFocused?: boolean;
  /**
   * Callback called when a close button (or the mask) of the menu is clicked.
   */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Callback called with the key pressed on the menu list.
   */
  handleKeys: (key: string) => void;
  /**
   * Callback called when the menu list receives the focus.
   */
  onFocus: (action: { e: FocusEvent<HTMLUListElement> }) => void;
  /**
   * Callback called when the menu list loses the focus.
   */
  onBlur: (action: { e: FocusEvent<HTMLUListElement> }) => void;
  /**
   * Items of the navigation bar.
   */
  children?: ReactNode;
};

const NavBarBase = ({
  onClick,
  id = "mainmenu",
  toggleMenuId = "togglemenu",
  isMenuFocused,
  className,
  handleKeys,
  onFocus,
  onBlur,
  children,
  isVisible,
}: NavBarBaseProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });

  const navClassName = getClassName({
    baseClassName: "af-nav",
    modifiers: [isVisible && "open"],
    className: "af-drawer left",
  });
  return (
    <div className={classNames("af-container", componentClassName)}>
      {isVisible ? (
        <button
          aria-controls={id}
          aria-haspopup="true"
          type="button"
          onClick={onClick}
          className="mask fade"
          id={`open-${toggleMenuId}`}
          aria-label="Fermer le menu"
        />
      ) : null}
      <nav
        className={navClassName}
        role="navigation"
        aria-label="Menu principal"
      >
        <div className="af-nav__aside-header">
          <h4 className="af-nav__aside-title">Menu</h4>
          <button
            aria-controls={id}
            aria-haspopup="true"
            onClick={onClick}
            type="button"
            className="af-nav__aside-close"
            id={`close-${toggleMenuId}`}
            aria-label="Fermer le menu"
          >
            ×
          </button>
        </div>
        <ul
          onKeyDown={(e) => {
            if (isHandledKey(e.key)) {
              e.preventDefault();
            }
            handleKeys(e.key);
          }}
          onFocus={(e) => {
            onFocus({ e });
          }}
          onBlur={(e) => {
            onBlur({ e });
          }}
          className={`af-nav__list ${
            isMenuFocused ? "af-nav__list--focused" : ""
          }`}
          role="menubar"
          id={id}
        >
          {children}
        </ul>
      </nav>
    </div>
  );
};

export { NavBarBase };
