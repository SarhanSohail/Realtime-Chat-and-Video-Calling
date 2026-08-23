import { describe, it, expect } from "vitest";
import { getStreamSafeImage } from "./stream";

describe("getStreamSafeImage", () => {
  it("returns undefined for no url", () => {
    expect(getStreamSafeImage(undefined, "user1")).toBeUndefined();
    expect(getStreamSafeImage("", "user1")).toBeUndefined();
  });

  it("passes a normal http(s) URL through unchanged", () => {
    const url = "https://avatar.iran.liara.run/public/12.png";
    expect(getStreamSafeImage(url, "user1")).toBe(url);
  });

  it("rewrites a base64 data URL to the backend avatar endpoint", () => {
    const result = getStreamSafeImage("data:image/jpeg;base64,abcd1234", "user1");
    expect(result).toContain("/avatars/user1");
    expect(result.startsWith("data:")).toBe(false);
  });

  it("returns undefined for a data URL with no user id to build a link from", () => {
    expect(getStreamSafeImage("data:image/jpeg;base64,abcd1234", undefined)).toBeUndefined();
  });
});
