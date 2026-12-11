import infoIcon from "@material-symbols/svg-400/outlined/info-fill.svg";
import { Fragment, type ReactNode } from "react";
import { generateId } from "../../../utilities/helpers/generateId";
import { getClassName } from "../../../utilities/helpers/getClassName";

import "@axa-fr/canopee-css/distributeur/Layout/Header/Infos/Infos.css";
import { Svg } from "../../../Svg";

const defaultClassName = "af-contrat";

export type TInfo = {
  /**
   * Value of the information, rendered in a `<dd>`.
   */
  definition: ReactNode;
  /**
   * Id of the term, used to label the definition. Generated if not provided.
   */
  id?: string;
  /**
   * Label of the information, rendered in a `<dt>`.
   */
  word: ReactNode;
};

export type InfosProps = {
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * List of information to display as a description list.
   */
  infos: TInfo[];
};

const Infos = ({ infos, className }: InfosProps) => {
  const componentClassName = getClassName({
    baseClassName: defaultClassName,
    className,
  });

  return (
    <div className={componentClassName}>
      <Svg className="af-contrat__icon" src={infoIcon} aria-hidden="true" />

      <dl className={`${defaultClassName}__list`}>
        {infos.map((info) => {
          const idTerm = info.id ?? `info-${generateId(info)}`;
          return (
            <Fragment key={idTerm}>
              <dt id={idTerm} className={`${defaultClassName}__word`}>
                {info.word}
              </dt>
              <dd
                className={`${defaultClassName}__def`}
                aria-labelledby={idTerm}
              >
                {info.definition}
              </dd>
            </Fragment>
          );
        })}
      </dl>
    </div>
  );
};

export { Infos };
