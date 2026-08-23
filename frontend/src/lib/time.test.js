import { describe, it, expect } from "vitest";
import { timeAgo } from "./time";

describe("timeAgo", () => {
  it("returns an empty string for no input", () => {
    expect(timeAgo(undefined)).toBe("");
    expect(timeAgo(null)).toBe("");
  });

  it("returns an empty string for an invalid date", () => {
    expect(timeAgo("not-a-date")).toBe("");
  });

  it("returns 'Just now' for a timestamp a few seconds ago", () => {
    const twoSecondsAgo = new Date(Date.now() - 2000).toISOString();
    expect(timeAgo(twoSecondsAgo)).toBe("Just now");
  });

  it("formats minutes ago", () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    expect(timeAgo(fiveMinutesAgo)).toBe("5 minutes ago");
  });

  it("formats a single hour without pluralizing", () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    expect(timeAgo(oneHourAgo)).toBe("1 hour ago");
  });

  it("formats days ago", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86400 * 1000).toISOString();
    expect(timeAgo(threeDaysAgo)).toBe("3 days ago");
  });
});
