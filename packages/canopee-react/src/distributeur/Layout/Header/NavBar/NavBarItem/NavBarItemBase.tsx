import {
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { getClassName } from "../../../../utilities";
import { isHandledKey } from "../NavBar.helpers";
import { handleLinkFocus } from "./NavBarItemBase.helpers";

export type NavBarItemBaseProps = HTMLAttributes<HTMLLIElement> & {
  /**
   * Element rendered as the item action (e.g. `NavBarItemLink`), receiving the
   * remaining props, `role`, `tabIndex` and `aria-expanded`.
   */
  actionElt: ReactElement<HTMLAttributes<HTMLElement>>;
  /**
   * Callback called on keydown on the item.
   */
  handleKeys: (event: KeyboardEvent<HTMLLIElement>) => void;
  /**
   * Whether the action element must have the focus.
   */
  hasFocus?: boolean;
  /**
   * Whether the submenu of the item is open, exposed with `aria-expanded`.
   */
  isMenuOpen?: boolean;
};
export const NavBarItemBase = ({
  tabIndex = -1,
  role = "menuitem",
  children,
  hasFocus,
  handleKeys,
  isMenuOpen,
  className,
  actionElt,
  ...otherProps
}: NavBarItemBaseProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-nav__item",
    className,
  });
  const ref = useRef(null);

  useEffect(() => {
    handleLinkFocus(ref?.current, hasFocus, isMenuOpen);
  }, [hasFocus, isMenuOpen]);

  /* On ajoute la classe permettant définir l'état ouvert sur l'élément
   * si celui a le focus, si le menu est ouvert et s'il possède des éléments enfants
   */
  const openClass = useMemo(
    () => (hasFocus && isMenuOpen && children ? "af-nav__item--open" : ""),
    [children, hasFocus, isMenuOpen],
  );

  return (
    <li
      className={`${componentClassName} ${openClass}`}
      role="none"
      onKeyDown={(e) => {
        if (isHandledKey(e.key)) {
          e.preventDefault();
        }
        handleKeys(e);
      }}
    >
      <actionElt.type
        key={actionElt.key}
        {...actionElt.props}
        {...otherProps}
        role={role}
        tabIndex={tabIndex}
        aria-expanded={isMenuOpen}
        ref={ref}
      />
      {children}
    </li>
  );
};
