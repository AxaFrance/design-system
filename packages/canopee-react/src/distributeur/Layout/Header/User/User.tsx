import "@axa-fr/canopee-css/distributeur/Layout/Header/User/User.css";
import type { MouseEvent, ReactNode } from "react";
import { getClassName } from "../../../utilities/helpers/getClassName";
import { InnerUser } from "./InnerUser";

const defaultClassName = "af-info-user";

export type UserProps = {
  /**
   * User's name
   */
  name: string;
  /**
   * User's profile or role, optional
   */
  profile?: string;
  /**
   * Children elements to be rendered next to the user's name and role
   */
  children?: ReactNode;
  /**
   * classNames to override completely the component's style
   */
  className?: string;
  /**
   * URL to navigate to when the user name is clicked
   * If provided, the user name will be wrapped in an anchor tag.
   * If not provided, the user name will be displayed as plain text.
   */
  href?: string;
  /**
   * Function to call when the user name link is clicked
   * @param action - Contains the event and optionally the path
   */
  onClick?: (action: {
    path?: string;
    event: MouseEvent<HTMLAnchorElement>;
  }) => void;
  /**
   * Optional path to be used in the onClick function
   * @example
   * ```tsx
   * <User onClick={({ path }) => console.log(path)} path="/user-profile" />
   * ```
   * This will log `/user-profile` when the user name link is clicked.
   */
  path?: string;
  /**
   * Optional `title` attribute (tooltip) of the user link, set only if `href` is provided.
   * The link is named by its visible content (name and profile): if you set a title,
   * start it with that text, e.g. "Pierre Martin, voir mon profil".
   */
  title?: string;
};

const User = ({
  children,
  className,
  href,
  name,
  path,
  profile,
  onClick,
  title,
}: UserProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });

  return (
    <div className={componentClassName}>
      {href ? (
        <a
          className={`${defaultClassName}__link`}
          href={href}
          title={title}
          onClick={(event) => onClick && onClick({ path, event })}
        >
          <InnerUser name={name} profile={profile} />
        </a>
      ) : (
        <InnerUser name={name} profile={profile} />
      )}
      {children}
    </div>
  );
};

export { User };
