import { useId } from "react";
import { Select } from "../../Form/Select";
import { getClassName } from "../../utilities";

export type ItemsProps = {
  /**
   * Id of the per-page select. Generated if not provided.
   */
  id?: string;
  /**
   * Additional class name(s) to apply to the form.
   */
  className?: string;
  /**
   * Text displayed before the per-page select
   * @default "Afficher"
   */
  displayLabel?: string;
  /**
   * Text displayed after the per-page select and used in page selection links label
   * @default "éléments"
   */
  elementsLabel?: string;
  /**
   * Possible values for the number of items displayed per page
   * @default [5, 10, 25, 50, 100]
   */
  items?: number[];
  /**
   * Number of items displayed per page
   * @default 10
   */
  numberItems?: number;
  /**
   * Aria label for the the per-page select
   * @default "Modifier le nombre d'éléments à afficher dans le tableau"
   */
  selectAriaLabel?: string;
  /**
   * Callback called with the new number of items per page when the select changes.
   */
  onChange: (e: { value: number }) => void;
};

const Items = ({
  className,
  onChange,
  displayLabel = "Afficher",
  elementsLabel = "éléments",
  selectAriaLabel = "Modifier le nombre d'éléments à afficher dans le tableau",
  id,
  items = [5, 10, 25, 50, 100],
  numberItems = 10,
}: ItemsProps) => {
  const defaultIdName = useId();
  const newId = id ?? defaultIdName;
  const componentClassName = getClassName({
    baseClassName: "af-paging__form",
    className,
  });
  return (
    <div className="af-paging__limit">
      <form className={componentClassName}>
        <div className="af-form__group">
          <div className="col col-sm-2 col-md-2 col-lg-2 col-xl-2">
            <label className="af-form__group-label" htmlFor={newId}>
              {displayLabel}
            </label>
          </div>
          <div className="col col-sm-10 col-md-10 col-lg-10 col-xl-10">
            <Select
              id={newId}
              value={numberItems}
              mode="base"
              onChange={(e) => {
                e.preventDefault();
                onChange({ value: Number(e.target.value) });
              }}
              aria-label={selectAriaLabel}
            >
              {items.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <span className="af-form__input-cmplt">{elementsLabel}</span>
          </div>
        </div>
      </form>
    </div>
  );
};

export { Items };
