import { describe, it, expect } from "vitest";
import { signupSchema, loginSchema, onboardingSchema, mongoIdParamSchema } from "../src/lib/validators.js";

describe("signupSchema", () => {
  it("accepts a valid signup payload", () => {
    const result = signupSchema.safeParse({
      fullName: "Jane Doe",
      email: "jane@example.com",
      password: "secret123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a password shorter than 6 characters", () => {
    const result = signupSchema.safeParse({
      fullName: "Jane",
      email: "jane@example.com",
      password: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = signupSchema.safeParse({
      fullName: "Jane",
      email: "not-an-email",
      password: "secret123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty full name", () => {
    const result = signupSchema.safeParse({ fullName: "", email: "jane@example.com", password: "secret123" });
    expect(result.success).toBe(false);
  });

  it("trims and lowercases the email", () => {
    const result = signupSchema.safeParse({
      fullName: "Jane",
      email: "  Jane@Example.com  ",
      password: "secret123",
    });
    expect(result.success).toBe(true);
    expect(result.data.email).toBe("jane@example.com");
  });
});

describe("loginSchema", () => {
  it("accepts a valid login payload", () => {
    const result = loginSchema.safeParse({ email: "jane@example.com", password: "anything" });
    expect(result.success).toBe(true);
  });

  it("rejects a missing password", () => {
    const result = loginSchema.safeParse({ email: "jane@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("onboardingSchema", () => {
  const base = {
    fullName: "Jane",
    bio: "Hello there",
    nativeLanguage: "english",
    location: "London",
  };

  it("accepts a valid payload with a normal image URL", () => {
    const result = onboardingSchema.safeParse({ ...base, profilePic: "https://example.com/avatar.png" });
    expect(result.success).toBe(true);
  });

  it("accepts a base64 image upload", () => {
    const result = onboardingSchema.safeParse({ ...base, profilePic: "data:image/jpeg;base64,abc123" });
    expect(result.success).toBe(true);
  });

  it("accepts an empty profilePic", () => {
    const result = onboardingSchema.safeParse({ ...base, profilePic: "" });
    expect(result.success).toBe(true);
  });

  it("rejects a non-image profilePic value", () => {
    const result = onboardingSchema.safeParse({ ...base, profilePic: "javascript:alert(1)" });
    expect(result.success).toBe(false);
  });

  it("rejects a profilePic payload larger than the size cap", () => {
    const oversized = `data:image/jpeg;base64,${"a".repeat(2_000_001)}`;
    const result = onboardingSchema.safeParse({ ...base, profilePic: oversized });
    expect(result.success).toBe(false);
  });

  it("accepts a profilePic payload right at the size cap", () => {
    const atLimit = `data:image/jpeg;base64,${"a".repeat(1_999_970)}`;
    const result = onboardingSchema.safeParse({ ...base, profilePic: atLimit });
    expect(result.success).toBe(true);
  });

  it("rejects a missing bio", () => {
    const result = onboardingSchema.safeParse({ ...base, bio: "" });
    expect(result.success).toBe(false);
  });

  it("rejects a missing location", () => {
    const result = onboardingSchema.safeParse({ ...base, location: "" });
    expect(result.success).toBe(false);
  });
});

describe("mongoIdParamSchema", () => {
  it("accepts a valid 24-character hex ObjectId", () => {
    const result = mongoIdParamSchema.safeParse({ id: "507f1f77bcf86cd799439011" });
    expect(result.success).toBe(true);
  });

  it("rejects a malformed id", () => {
    const result = mongoIdParamSchema.safeParse({ id: "not-an-id" });
    expect(result.success).toBe(false);
  });
});
