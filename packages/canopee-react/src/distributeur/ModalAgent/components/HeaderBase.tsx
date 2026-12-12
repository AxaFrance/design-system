import { getClassName } from "../../utilities/helpers/getClassName";

export type ModalHeaderBaseProps = React.HTMLAttributes<HTMLDivElement> & {};

const HeaderBase = ({ className, ...rest }: ModalHeaderBaseProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-modal__header",
    className,
  });

  return <header {...rest} className={componentClassName} />;
};

export { HeaderBase };
