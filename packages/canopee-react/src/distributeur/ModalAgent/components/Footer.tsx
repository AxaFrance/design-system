import { getClassName } from "../../utilities/helpers/getClassName";

export type ModalFooterProps = React.HTMLAttributes<HTMLDivElement> & {};

const Footer = ({ className, ...rest }: ModalFooterProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-modal__footer",
    className,
  });

  return <footer {...rest} className={componentClassName} />;
};

export { Footer };
