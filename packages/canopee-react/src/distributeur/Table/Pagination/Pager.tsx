import "@axa-fr/canopee-css/distributeur/Table/Pager.css";
import type { ComponentPropsWithoutRef } from "react";
import { getClassName } from "../../utilities";
import { Li } from "./Li";
import { LiPoint } from "./LiPoint";
import { PaginationButton } from "./PaginationButton";

export type PagerProps = Pick<
  ComponentPropsWithoutRef<typeof PaginationButton>,
  "onChange"
> & {
  /**
   * Additional class name(s) to apply to the component.
   */
  className?: string;
  /**
   * Total number of pages in the table
   * @default 1
   */
  numberPages?: number;
  /**
   * Current page
   * @default 1
   */
  currentPage?: number;
  /**
   * "default" or "light".
   * Default displays the first, last, previous and next pages.
   * Light displays only previous and next buttons, and "{currentPage} {ofLabel} {numberPages}"
   * @default "default"
   */
  mode?: "default" | "light";
  /**
   * Label for the previous button
   * @default "« Précédent"
   */
  previousLabel?: string;
  /**
   * Label for the next button
   * @default "Suivant »"
   */
  nextLabel?: string;
  /**
   * Label for page links and select
   * @default "éléments"
   */
  elementsLabel?: string;
  /**
   * Label for text betweeen current page a total number of pages. Only used in "light" mode
   * @default "sur"
   */
  ofLabel?: string;
};

const Pager = ({
  className,
  numberPages = 1,
  currentPage = 1,
  onChange,
  mode = "default",
  previousLabel = "« Précédent",
  nextLabel = "Suivant »",
  elementsLabel = "éléments",
  ofLabel = "sur",
}: PagerProps) => {
  const hasNext = currentPage < numberPages;
  const hasPrevious = currentPage > 1;

  const componentClassName = getClassName({
    baseClassName: "af-pager",
    className,
  });

  if (mode === "light") {
    return (
      <nav className={componentClassName}>
        <ul className="af-pager__pagination">
          <PaginationButton
            onChange={onChange}
            value={currentPage - 1}
            active={hasPrevious}
            isVisible
            ariaLabel={`Page précédente des ${elementsLabel}`}
          >
            <i
              className="glyphicon glyphicon-chevron-left"
              aria-hidden="true"
            />
          </PaginationButton>
          <LiPoint isVisible>
            {currentPage} {ofLabel} {numberPages}
          </LiPoint>
          <PaginationButton
            onChange={onChange}
            value={currentPage + 1}
            active={hasNext}
            isVisible
            ariaLabel={`Page suivante des ${elementsLabel}`}
          >
            <i
              className="glyphicon glyphicon-chevron-right"
              aria-hidden="true"
            />
          </PaginationButton>
        </ul>
      </nav>
    );
  }

  return (
    <nav className={componentClassName}>
      <ul className="af-pager__pagination">
        <PaginationButton
          onChange={onChange}
          value={currentPage - 1}
          active={hasPrevious}
          isVisible
          ariaLabel={`Page précédente des ${elementsLabel}`}
        >
          {previousLabel}
        </PaginationButton>

        <Li
          onChange={onChange}
          value={1}
          isVisible={numberPages > 1 && currentPage > 1}
          pageLinkLabel={elementsLabel}
        />
        <LiPoint isVisible={currentPage > 3}>...</LiPoint>
        <Li
          onChange={onChange}
          value={currentPage - 1}
          isVisible={numberPages > 2 && currentPage > 2}
          pageLinkLabel={elementsLabel}
        />
        <Li
          onChange={onChange}
          value={currentPage}
          active
          isVisible={numberPages > 0}
          pageLinkLabel={elementsLabel}
        />
        <Li
          onChange={onChange}
          value={currentPage + 1}
          isVisible={currentPage < numberPages - 1}
          pageLinkLabel={elementsLabel}
        />
        <LiPoint isVisible={currentPage < numberPages - 2}>...</LiPoint>
        <Li
          onChange={onChange}
          value={numberPages}
          isVisible={currentPage < numberPages}
          pageLinkLabel={elementsLabel}
        />

        <PaginationButton
          onChange={onChange}
          value={currentPage + 1}
          active={hasNext}
          isVisible
          ariaLabel={`Page suivante des ${elementsLabel}`}
        >
          {nextLabel}
        </PaginationButton>
      </ul>
    </nav>
  );
};

export { Pager };
