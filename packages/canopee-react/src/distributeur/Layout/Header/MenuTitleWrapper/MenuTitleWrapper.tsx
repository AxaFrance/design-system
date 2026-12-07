import { useCallback, useState, type ComponentProps } from "react";
import { HeaderTitle } from "../HeaderTitle/HeaderTitle";
import { NavBar } from "../NavBar";

export type MenuTitleWrapperProps = {
  /**
   * Items of the navigation bar (e.g. `NavBarItem`).
   */
  children: React.ReactNode;
  /**
   * Initial visibility of the navigation menu.
   */
  menuVisible: boolean;
  /**
   * Subtitle displayed in the title bar.
   */
  subtitle: string;
  /**
   * Title displayed in the title bar.
   */
  title: string;
  /**
   * Props passed to the `NavBar`, overriding the default ones.
   */
  navBarProps?: Partial<ComponentProps<typeof NavBar>>;
};

const MenuTitleWrapper = ({
  children,
  menuVisible,
  subtitle,
  title,
  navBarProps,
}: MenuTitleWrapperProps) => {
  const [isMenuVisible, setIsMenuVisible] = useState(menuVisible);

  const handleClick = useCallback(() => {
    const { body } = document;
    body.classList.toggle("af-menu-open");
    setIsMenuVisible((prev) => !prev);
  }, []);

  return (
    <>
      <NavBar isVisible={isMenuVisible} onClick={handleClick} {...navBarProps}>
        {children}
      </NavBar>
      <HeaderTitle
        title={title}
        subtitle={subtitle}
        toggleMenu={handleClick}
        isMenuOpen={navBarProps?.isVisible ?? isMenuVisible}
      />
    </>
  );
};

export { MenuTitleWrapper };
