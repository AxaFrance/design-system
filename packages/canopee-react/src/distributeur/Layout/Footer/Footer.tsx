import "@axa-fr/canopee-css/distributeur/Layout/Footer/Footer.css";
import "@axa-fr/canopee-css/distributeur/common/breakpoints.css";
import logo from "@axa-fr/canopee-css/logo-axa.svg";
import classNames from "classnames";
import { type PropsWithChildren } from "react";

export type FooterProps = {
  /**
   * URL of the link wrapping the logo, opened in a new tab.
   * @default "https://www.axa.fr/"
   */
  href?: string;
  /**
   * `title` attribute of the logo link.
   * @default "Site Axa"
   */
  title?: string;
  /**
   * Alternative text of the logo image.
   * @default "Logo Axa"
   */
  alt?: string;
  /**
   * Source of the logo image. The logo is not displayed if empty.
   * @default AXA logo
   */
  icon?: string;
  /**
   * Class name(s) of the footer. Replaces the default `af-footer` class.
   * @default "af-footer"
   */
  className?: string;
  /**
   * Version of the application, displayed as "Version {version}" when set.
   */
  version?: string;
};

export const Footer = ({
  className = "af-footer",
  href = "https://www.axa.fr/",
  title = "Site Axa",
  icon = logo,
  alt = "Logo Axa",
  version,
  children = `© ${new Date().getFullYear()} AXA Tous droits réservés`,
  ...props
}: PropsWithChildren<FooterProps>) => (
  <footer className={classNames("af-container", className)} {...props}>
    {Boolean(icon) && (
      <a
        className="af-logo"
        href={href}
        title={title}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img className="af-logo__brand" src={icon} alt={alt} />
      </a>
    )}
    <div className="af-footer-content">{children}</div>
    {version ? (
      <span className="af-footer-version">Version {version}</span>
    ) : null}
  </footer>
);
Footer.displayName = "Footer";
