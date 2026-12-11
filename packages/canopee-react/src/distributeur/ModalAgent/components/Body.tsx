import { getClassName } from "../../utilities/helpers/getClassName";

export type ModalBodyProps = React.HTMLAttributes<HTMLDivElement> & {};

const Body = ({ children, className, ...otherProps }: ModalBodyProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-modal__body",
    className,
  });
  return (
    <section className={componentClassName} {...otherProps}>
      {children}
    </section>
  );
};

export { Body };
