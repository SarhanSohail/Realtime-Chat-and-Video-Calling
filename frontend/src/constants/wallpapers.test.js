import { describe, it, expect } from "vitest";
import { CHAT_WALLPAPERS, getWallpaperById } from "./wallpapers";

describe("getWallpaperById", () => {
  it("returns the matching wallpaper", () => {
    const result = getWallpaperById("mint");
    expect(result.id).toBe("mint");
  });

  it("falls back to the first wallpaper (default/none) for an unknown id", () => {
    const result = getWallpaperById("does-not-exist");
    expect(result.id).toBe(CHAT_WALLPAPERS[0].id);
  });

  it("falls back to the default for a missing id", () => {
    const result = getWallpaperById(undefined);
    expect(result.id).toBe("none");
  });

  it("exposes at least 4 built-in options plus the default", () => {
    expect(CHAT_WALLPAPERS.length).toBeGreaterThanOrEqual(5);
  });
});
