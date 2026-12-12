import React, {
  type KeyboardEvent,
  type ReactElement,
  useCallback,
  useState,
} from "react";
import { getPosition } from "../NavBar.helpers";
import { NavBarItemBase, type NavBarItemBaseProps } from "./NavBarItemBase";
import { getClassName } from "../../../../utilities";

const defaultClassName = "af-nav__item";

type ChildrenProps = {
  tabIndex?: number;
  hasFocus?: boolean;
  [key: string]: unknown;
};

export type NavBarItemProps = Omit<
  NavBarItemBaseProps,
  "handleKeys" | "isMenuOpen" | "position"
> & {
  /**
   * `aria-label` of the submenu list.
   * @default ""
   */
  ariaLabel?: string;
  /**
   * Submenu items. When set, the item opens a submenu with the arrow keys.
   */
  children?: ReactElement<ChildrenProps> | ReactElement<ChildrenProps>[];
  /**
   * Whether the item is the current one, adds the `af-nav__item--active` class.
   * @default false
   */
  active?: boolean;
};

const NavBarItem = ({
  children,
  hasFocus = false,
  actionElt,
  ariaLabel = "",
  tabIndex = -1,
  role = "menuitem",
  className,
  active = false,
  ...otherProps
}: NavBarItemProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [position, setPosition] = useState(0);

  const moveBykey = useCallback(
    (key: string) => {
      const newPosition = getPosition(
        React.Children.count(children),
        position,
        key,
      );
      setPosition(newPosition);
    },
    [position, children],
  );

  const openMenu = useCallback(() => {
    if (children) {
      setIsMenuOpen(true);
    }
  }, [children]);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    setPosition(0);
  }, []);

  const handleKeys = useCallback(
    ({ key }: KeyboardEvent<HTMLElement>) => {
      if (!children) {
        return;
      }

      if (key === "ArrowDown") {
        if (!isMenuOpen) {
          openMenu();
        } else {
          moveBykey(key);
        }
      }

      if (key === "ArrowUp" && isMenuOpen) {
        if (position === 0) {
          closeMenu();
        } else {
          moveBykey(key);
        }
      }

      if (
        key === "ArrowRight" ||
        key === "ArrowLeft" ||
        key === "Escape" ||
        key === "Tab"
      ) {
        closeMenu();
      }
    },
    [children, isMenuOpen, position, moveBykey, openMenu, closeMenu],
  );

  const renderChild = useCallback(
    (child: ReactElement<ChildrenProps>, childIndex: number) =>
      React.cloneElement(child, {
        className: child.props.className,
        "aria-current":
          childIndex === position && isMenuOpen ? "page" : undefined,
        tabIndex: childIndex === position && isMenuOpen ? 0 : -1,
        key: `child${childIndex}`,
        hasFocus: hasFocus && position === childIndex && isMenuOpen,
      }),
    [position, isMenuOpen, hasFocus],
  );

  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    modifiers: [active ? "active" : ""],
    className,
  });
  return (
    <NavBarItemBase
      className={componentClassName}
      role={role}
      hasFocus={hasFocus}
      tabIndex={tabIndex}
      isMenuOpen={isMenuOpen}
      handleKeys={handleKeys}
      actionElt={actionElt}
      {...otherProps}
    >
      {children ? (
        <>
          <i
            key={`icon${tabIndex}`}
            className="glyphicon glyphicon-arrow-xs-down"
            aria-hidden="true"
          />
          <ul
            key={`list${tabIndex}`}
            className="af-nav__list af-nav__list--children"
            role="menu"
            aria-label={ariaLabel}
          >
            {React.Children.map(children, renderChild)}
          </ul>
        </>
      ) : null}
    </NavBarItemBase>
  );
};

export { NavBarItem };
