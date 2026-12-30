import "@axa-fr/canopee-css/distributeur/Form/NestedQuestion/NestedQuestion.css";
import type { PropsWithChildren } from "react";
import { getClassName } from "../../utilities";

const baseClassName = "af-form__nested-question";

export type NestedQuestionProps = {
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
} & PropsWithChildren;

export const NestedQuestion = ({
  children,
  className,
}: NestedQuestionProps) => {
  const componentClassName = getClassName({
    baseClassName,
    className,
  });

  return (
    <section className={componentClassName}>
      <div className={`${baseClassName}-arrow`} />
      <section>{children}</section>
    </section>
  );
};
