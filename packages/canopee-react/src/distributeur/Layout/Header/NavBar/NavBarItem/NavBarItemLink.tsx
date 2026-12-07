import type { AllHTMLAttributes, RefObject } from "react";

const defaultClassName = "af-nav__link";
export type NavBarItemLinkProps = AllHTMLAttributes<HTMLAnchorElement> & {
  /**
   * Keyboard handler of the link.
   */
  handleKeys: () => void;
  /**
   * Whether the related submenu is open, exposed with `aria-expanded`.
   * @default false
   */
  isMenuOpen?: boolean;
  /**
   * Ref set on the `<a>` element.
   */
  refCallBackFocus: RefObject<HTMLAnchorElement>;
};

const NavBarItemLink = ({
  className = defaultClassName,
  label,
  href = "#",
  tabIndex = -1,
  role = "menuitem",
  refCallBackFocus,
  isMenuOpen = false,
  ...otherProps
}: NavBarItemLinkProps) => (
  <a
    className={className}
    ref={refCallBackFocus}
    role={role}
    href={href}
    tabIndex={tabIndex}
    aria-expanded={isMenuOpen}
    {...otherProps}
  >
    {label}
  </a>
);

export { NavBarItemLink };
