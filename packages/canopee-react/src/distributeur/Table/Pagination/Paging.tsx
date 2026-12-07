import "@axa-fr/canopee-css/distributeur/Table/Paging.css";
import { type ComponentPropsWithoutRef, useCallback } from "react";
import { getClassName } from "../../utilities";
import { Items } from "./Items";
import { Pager } from "./Pager";

type PagingComponentProps = ComponentPropsWithoutRef<typeof Pager> &
  ComponentPropsWithoutRef<typeof Items>;

type OnChangeItems = ComponentPropsWithoutRef<typeof Items>["onChange"];

type OnChangePager = (e: { numberItems: number; page: number }) => void;
export type PagingProps = Omit<PagingComponentProps, "onChange"> & {
  /**
   * Callback called with the number of items per page and the current page,
   * when one of them changes.
   */
  onChange?: OnChangePager;
  /**
   * Aria label of the per-page select.
   */
  selectPageSizeLabel?: string;
};

const Paging = ({
  className,
  currentPage = 1,
  displayLabel,
  elementsLabel,
  selectPageSizeLabel,
  id,
  mode,
  nextLabel,
  numberItems = 10,
  numberPages,
  ofLabel,
  previousLabel,
  items,
  onChange,
}: PagingProps) => {
  const componentClassName = getClassName({
    baseClassName: "af-paging",
    className,
  });

  const handleChangeItems = useCallback<OnChangeItems>(
    (e) =>
      onChange &&
      onChange({
        numberItems: e.value,
        page: currentPage,
      }),
    [currentPage, onChange],
  );

  const handleChangePager = useCallback<OnChangeItems>(
    (e) =>
      onChange &&
      onChange({
        numberItems,
        page: e.value,
      }),
    [numberItems, onChange],
  );

  return (
    <div className={componentClassName}>
      <div className="af-paging__limit">
        <Items
          onChange={handleChangeItems}
          numberItems={numberItems}
          id={id}
          displayLabel={displayLabel}
          selectAriaLabel={selectPageSizeLabel}
          elementsLabel={elementsLabel}
          items={items}
        />
      </div>
      <div className="af-paging__pager">
        <Pager
          onChange={handleChangePager}
          currentPage={currentPage}
          numberPages={numberPages}
          previousLabel={previousLabel}
          nextLabel={nextLabel}
          elementsLabel={elementsLabel}
          ofLabel={ofLabel}
          mode={mode}
        />
      </div>
    </div>
  );
};

export { Paging };
