import React, {
  isValidElement,
  useCallback,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { getPosition } from "./NavBar.helpers";
import { NavBarBase } from "./NavBarBase";

type ChildrenProps = {
  tabIndex?: number;
  hasFocus?: boolean;
  [key: string]: unknown;
};

export type NavBarProps = {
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
   * Index of the item that initially has the keyboard focus.
   * @default 0
   */
  positionInit?: number;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Whether the menu is open (mobile drawer).
   */
  isVisible: boolean;
  /**
   * Items of the navigation bar (e.g. `NavBarItem`).
   */
  children: ReactNode;
  /**
   * Callback called when a close button (or the mask) of the menu is clicked.
   */
  onClick: (event: React.MouseEvent) => void;
};
const NavBar = ({ positionInit = 0, children, ...otherProps }: NavBarProps) => {
  const [isMenuFocused, setIsMenuFocused] = useState(false);
  const [position, setPosition] = useState(positionInit);
  const validChildren = useMemo<ReactElement<ChildrenProps>[]>(
    () =>
      (
        React.Children.map(
          children as ReactElement<ChildrenProps>[],
          (child) => isValidElement(child) && child,
        ) ?? []
      ).filter((c) => Boolean(c)),
    [children],
  );

  const handleKeys = useCallback(
    (key: string) => {
      if (key === "ArrowRight" || key === "ArrowLeft") {
        const newPosition = getPosition(validChildren.length, position, key);
        setPosition(newPosition);
      }
    },
    [position, validChildren],
  );

  return (
    <NavBarBase
      {...otherProps}
      onFocus={() => setIsMenuFocused(true)}
      onBlur={() => setIsMenuFocused(false)}
      handleKeys={handleKeys}
      isMenuFocused={isMenuFocused}
    >
      {React.Children.map(validChildren, (child, index) => {
        const isCurrent = index === position;
        return React.cloneElement(child, {
          key: `NavBarItem`,
          active: isCurrent,
          tabIndex: isCurrent ? 0 : -1,
          index,
          hasFocus: isMenuFocused && isCurrent,
          onClick: () => setPosition(index),
        });
      })}
    </NavBarBase>
  );
};

export { NavBar };
