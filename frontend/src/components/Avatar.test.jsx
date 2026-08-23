import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Avatar from "./Avatar";

describe("Avatar", () => {
  it("renders the image when a src is provided", () => {
    render(<Avatar src="https://example.com/photo.jpg" name="Jane Doe" />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "https://example.com/photo.jpg");
  });

  it("shows initials when no src is provided", () => {
    render(<Avatar name="Jane Doe" />);
    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("falls back to initials if the image fails to load", () => {
    render(<Avatar src="https://example.com/broken.jpg" name="Jane Doe" />);
    const img = screen.getByRole("img");

    fireEvent.error(img);

    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("shows a single-letter fallback for a one-word name", () => {
    render(<Avatar name="Cher" />);
    expect(screen.getByText("CH")).toBeInTheDocument();
  });

  it("shows a '?' fallback when there's no name either", () => {
    render(<Avatar />);
    expect(screen.getByText("?")).toBeInTheDocument();
  });
});
