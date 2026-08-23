import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/server.js";

describe("GET /api/health", () => {
  it("returns a 200 ok status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});

describe("unmatched API routes", () => {
  it("returns a JSON 404 instead of falling through to the SPA shell", async () => {
    const res = await request(app).get("/api/this-route-does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Route not found/);
  });
});

describe("auth input validation", () => {
  it("rejects signup with a short password before ever touching the database", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ fullName: "Jane", email: "jane@example.com", password: "123" });

    expect(res.status).toBe(400);
  });

  it("rejects signup with a malformed email", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ fullName: "Jane", email: "not-an-email", password: "secret123" });

    expect(res.status).toBe(400);
  });

  it("rejects login with a missing password", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "jane@example.com" });
    expect(res.status).toBe(400);
  });
});

describe("protected routes without a token", () => {
  it("rejects /api/auth/me with 401", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("rejects /api/users/friends with 401", async () => {
    const res = await request(app).get("/api/users/friends");
    expect(res.status).toBe(401);
  });
});
