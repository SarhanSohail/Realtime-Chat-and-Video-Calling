import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PasswordInput from "./PasswordInput";

describe("PasswordInput", () => {
  it("masks the password by default", () => {
    render(<PasswordInput value="secret123" onChange={() => {}} />);
    const input = screen.getByPlaceholderText("********");
    expect(input).toHaveAttribute("type", "password");
  });

  it("reveals the password when the toggle is clicked", () => {
    render(<PasswordInput value="secret123" onChange={() => {}} />);
    const input = screen.getByPlaceholderText("********");
    const toggle = screen.getByLabelText("Show password");

    fireEvent.click(toggle);

    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByLabelText("Hide password")).toBeInTheDocument();
  });

  it("calls onChange when the user types", () => {
    const handleChange = vi.fn();
    render(<PasswordInput value="" onChange={handleChange} />);
    const input = screen.getByPlaceholderText("********");

    fireEvent.change(input, { target: { value: "a" } });

    expect(handleChange).toHaveBeenCalledOnce();
  });
});
