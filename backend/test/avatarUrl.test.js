import { describe, it, expect } from "vitest";
import { resolveAvatarUrl } from "../src/lib/avatarUrl.js";

describe("resolveAvatarUrl", () => {
  it("returns undefined for an empty value", () => {
    expect(resolveAvatarUrl("", "user1")).toBeUndefined();
  });

  it("returns undefined when no value is given", () => {
    expect(resolveAvatarUrl(undefined, "user1")).toBeUndefined();
  });

  it("passes a normal http(s) URL through unchanged", () => {
    const url = "https://avatar.iran.liara.run/public/12.png";
    expect(resolveAvatarUrl(url, "user1")).toBe(url);
  });

  it("rewrites a base64 data URL to a short backend link instead of forwarding it", () => {
    const result = resolveAvatarUrl("data:image/jpeg;base64,abcd1234", "user1");
    expect(result).toContain("/api/avatars/user1");
    expect(result.startsWith("data:")).toBe(false);
  });

  it("returns undefined for a data URL when no user id is available", () => {
    expect(resolveAvatarUrl("data:image/jpeg;base64,abcd1234", undefined)).toBeUndefined();
  });
});
