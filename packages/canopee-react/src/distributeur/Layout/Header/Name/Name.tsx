import "@axa-fr/canopee-css/distributeur/Layout/Header/Logo/Logo.css";
import "@axa-fr/canopee-css/distributeur/Layout/Header/Name/Name.css";
import { type MouseEvent } from "react";
import { getClassName } from "../../../utilities/helpers/getClassName";

const defaultClassName = "af-header__name";

export type NameProps = {
  /**
   * Alternative text of the logo image.
   * @default "logo"
   */
  alt?: string;
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Source of the logo image.
   */
  img?: string;
  /**
   * Callback called when the logo link (pointing to "/") is clicked.
   */
  onClick?: (action: { event: MouseEvent<HTMLAnchorElement> }) => void;
  /**
   * Subtitle of the application, displayed under the title.
   */
  subtitle?: string;
  /**
   * Title of the application.
   */
  title: string;
};

const Name = ({
  alt = "logo",
  className,
  img,
  onClick,
  subtitle,
  title,
}: NameProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });

  return (
    <div className={componentClassName}>
      <a
        className="af-logo"
        href="/"
        onClick={(event) => onClick && onClick({ event })}
      >
        <img className="af-logo__brand" src={img} alt={alt} />
      </a>
      <p className="af-header__title">
        {title}
        <span className="af-header__subtitle">{subtitle}</span>
      </p>
    </div>
  );
};

export { Name };
