import { describe, it, expect } from "vitest";
import { capitalize } from "../constants";

describe("capitalize", () => {
  it("capitalizes the first letter of a lowercase word", () => {
    expect(capitalize("english")).toBe("English");
  });

  it("leaves an already-capitalized word unchanged", () => {
    expect(capitalize("English")).toBe("English");
  });

  it("returns an empty string for falsy input", () => {
    expect(capitalize("")).toBe("");
    expect(capitalize(undefined)).toBe("");
    expect(capitalize(null)).toBe("");
  });

  it("only capitalizes the first character, leaving the rest untouched", () => {
    expect(capitalize("mandarin chinese")).toBe("Mandarin chinese");
  });
});
