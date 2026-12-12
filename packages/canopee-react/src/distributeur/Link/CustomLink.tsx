import type { ReactNode } from "react";
import { linkClassName } from "./linkClassName";

type CustomLinkProps = {
  /**
   * Renders a custom link element (e.g. a router link) with the link `className`.
   */
  render: (props: { className: string }) => ReactNode;
};

const CustomLink = (props: CustomLinkProps) => {
  const { render } = props;

  return render({ className: linkClassName, ...props });
};

export { CustomLink, type CustomLinkProps };
