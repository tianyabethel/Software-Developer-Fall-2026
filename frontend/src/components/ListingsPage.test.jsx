import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ListingsPage from "../pages/ListingsPage";
import { fetchProperties } from "../api/client";

vi.mock("../api/client", () => ({
  fetchProperties: vi.fn(),
}));

describe("ListingsPage sorting", () => {
  beforeEach(() => {
    fetchProperties.mockResolvedValue({
      results: [],
      total: 0,
    });
  });

  it("loads properties sorted by price by default", async () => {
    render(<ListingsPage onSelectProperty={vi.fn()} />);

    await waitFor(() => {
      expect(fetchProperties).toHaveBeenCalledWith(
        expect.objectContaining({
          sortBy: "price",
          sortOrder: "ASC",
        })
      );
    });
  });

  it.each([
    ["Bedrooms", "beds"],
    ["Date Listed", "dateListed"],
    ["Lot Size", "lotSize"],
  ])("sorts properties by %s", async (label, value) => {
    render(<ListingsPage onSelectProperty={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Sort properties:"), {
      target: { value },
    });

    await waitFor(() => {
      expect(fetchProperties).toHaveBeenLastCalledWith(
        expect.objectContaining({
          sortBy: value,
          sortOrder: "ASC",
          offset: 0,
        })
      );
    });
  });
});
