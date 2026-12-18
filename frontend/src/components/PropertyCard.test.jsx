import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PropertyCard from "./PropertyCard";

const property = {
  L_Photos: JSON.stringify(["https://example.com/house.jpg"]),
  L_Address: "123 Main Street",
  L_SystemPrice: 450000,
  L_City: "Irvine",
  L_State: "CA",
  L_Keyword2: 3,
  LM_Dec_3: 2,
  LM_Int2_3: 1800,
};

describe("PropertyCard", () => {
  it("renders property details", () => {
    render(<PropertyCard property={property} />);

    expect(screen.getByText("$450,000")).toBeInTheDocument();
    expect(screen.getByText("123 Main Street")).toBeInTheDocument();
    expect(screen.getByText("Irvine, CA")).toBeInTheDocument();
    expect(screen.getByText("3 beds")).toBeInTheDocument();
    expect(screen.getByText("2 baths")).toBeInTheDocument();
    expect(screen.getByText("1,800 sqft")).toBeInTheDocument();
  });

  it("renders the first valid property photo", () => {
    render(<PropertyCard property={property} />);

    const image = screen.getByRole("img", {
      name: "123 Main Street",
    });

    expect(image).toHaveAttribute(
      "src",
      "https://example.com/house.jpg"
    );
  });

  it("renders a fallback when no photo is available", () => {
    render(
      <PropertyCard
        property={{ ...property, L_Photos: null }}
      />
    );

    expect(screen.getByText("No photo available")).toBeInTheDocument();
  });

  it("renders fallback text when property details are missing", () => {
    render(
      <PropertyCard
        property={{
          L_Photos: null,
          L_SystemPrice: null,
          L_Keyword2: null,
          LM_Dec_3: null,
          LM_Int2_3: null,
        }}
      />
    );

    expect(screen.getByText("Price unavailable")).toBeInTheDocument();
    expect(screen.getByText("Address unavailable")).toBeInTheDocument();
    expect(screen.getByText("Location unavailable")).toBeInTheDocument();
    expect(screen.getByText("— beds")).toBeInTheDocument();
    expect(screen.getByText("— baths")).toBeInTheDocument();
    expect(screen.getByText("— sqft")).toBeInTheDocument();
  });

  it("calls onClick when the card is clicked", () => {
    const handleClick = vi.fn();

    render(
      <PropertyCard property={property} onClick={handleClick} />
    );

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard activation with Enter", () => {
    const handleClick = vi.fn();

    render(
      <PropertyCard property={property} onClick={handleClick} />
    );

    fireEvent.keyDown(screen.getByRole("button"), {
      key: "Enter",
    });

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard activation with Space", () => {
    const handleClick = vi.fn();

    render(
      <PropertyCard property={property} onClick={handleClick} />
    );

    fireEvent.keyDown(screen.getByRole("button"), {
      key: " ",
    });

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
