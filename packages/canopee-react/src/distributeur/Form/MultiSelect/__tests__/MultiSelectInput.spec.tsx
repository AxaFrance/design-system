import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { MessageTypes } from "../../core";
import { MultiSelectInput } from "../MultiSelectInput";
import { options, values } from "./MultiSelect.spec";

describe("MultiSelectInput", () => {
  it("should show an error border when an error message is displayed", () => {
    const { container } = render(
      <MultiSelectInput
        label="Place type"
        name="placeType"
        options={options}
        values={values}
        forceDisplayMessage
        message="Le champ est en erreur"
        messageType={MessageTypes.error}
      />,
    );

    expect(
      container.querySelector(".af-form__select--error"),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    const control = container.querySelector(".react-select > div");
    expect(control).not.toBeNull();
    const controlClassName = control?.classList.item(0) ?? "";
    const controlStyles = Array.from(
      document.head.querySelectorAll('style[data-emotion="css"]'),
    ).find((style) => style.textContent?.includes(`.${controlClassName}{`));

    expect(controlStyles?.textContent).toContain(
      "border-color:var(--error-color)",
    );
  });

  it("shouldn't have an accessibility violation <Select />", async () => {
    // Act
    const { container } = render(
      <MultiSelectInput
        label="Place type *"
        name="placeType"
        id="multiselectid"
        options={options}
        onChange={vi.fn()}
        values={values}
        helpMessage="Enter the place type"
        messageType={MessageTypes.error}
      />,
    );

    // Assert
    expect(await axe(container)).toHaveNoViolations();
  });
});
