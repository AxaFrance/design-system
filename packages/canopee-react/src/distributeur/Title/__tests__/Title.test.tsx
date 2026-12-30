import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { Title } from "../Title";

describe("Title", () => {
  it("should render children", () => {
    // Act
    render(<Title>A title</Title>);

    // Assert
    expect(
      screen.getByRole("heading", { name: /A title/, level: 2 }),
    ).toBeInTheDocument();
  });

  it("should have default class", () => {
    // Act
    render(<Title>A title</Title>);

    // Assert
    expect(
      screen.getByRole("heading", { name: /A title/, level: 2 }),
    ).toHaveClass("af-title", {
      exact: true,
    });
  });

  it("should have custom class", () => {
    // Act
    render(<Title className="custom-class">A title</Title>);

    // Assert
    expect(
      screen.getByRole("heading", { name: /A title/, level: 2 }),
    ).toHaveClass("af-title custom-class", {
      exact: true,
    });
  });

  it("should have correct heading level", () => {
    // Act
    render(<Title heading="h3">A title</Title>);

    // Assert
    expect(
      screen.getByRole("heading", { name: /A title/, level: 3 }),
    ).toBeInTheDocument();
  });

  it("shouldn't have an accessibility violation <Title/>", async () => {
    // Act
    const { container } = render(<Title heading="h3">A title</Title>);

    // Assert
    expect(await axe(container)).toHaveNoViolations();
  });

  it("should be wrapped in a container", async () => {
    // Act
    render(<Title heading="h3">A title</Title>);

    // Assert
    const container = screen.getByRole("heading", {
      name: /A title/,
      level: 3,
    }).parentElement as HTMLElement;
    expect(container.getAttribute("class")).toEqual("af-title--container");
  });

  it("content left should be outside the heading", () => {
    // Act
    render(
      <Title
        heading="h3"
        contentLeft={<button type="button">Some content</button>}
      >
        A title
      </Title>,
    );

    // Assert
    const heading = screen.getByRole("heading", {
      name: "A title",
      level: 3,
    });

    const contentLeft = screen.getByRole("button", { name: "Some content" });
    expect(heading).not.toContainElement(contentLeft);
    expect(contentLeft.parentElement).toHaveClass("af-title__content-left");
  });

  it("content right should be child of content-right div", () => {
    // Act
    render(
      <Title heading="h3" contentRight={<p>Some content</p>}>
        A title
      </Title>,
    );

    // Assert
    expect(screen.getByText("Some content").parentElement).toHaveClass(
      "af-title__content-right",
    );
  });

  it("should show divider by default", () => {
    const { container } = render(<Title>A title</Title>);

    expect(container.querySelector("hr.af-divider")).toBeInTheDocument();
  });

  it("should hide divider when withDivider is false", () => {
    // Act
    const { container } = render(<Title withDivider={false}>A title</Title>);

    // Assert
    expect(container.querySelector("hr.af-divider")).toBeNull();
  });
});
