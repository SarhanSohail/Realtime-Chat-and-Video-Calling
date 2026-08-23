import { describe, it, expect, vi } from "vitest";
import { z } from "zod";
import { validate } from "../src/middleware/validate.js";

describe("validate middleware", () => {
  it("calls next() and replaces req.body with the parsed data on success", () => {
    const schema = z.object({ name: z.string().trim().min(1) });
    const req = { body: { name: "  Jane  " } };
    const res = {};
    const next = vi.fn();

    validate(schema)(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.body.name).toBe("Jane");
  });

  it("responds 400 with an issue list and never calls next() on failure", () => {
    const schema = z.object({ name: z.string().min(1, "Name is required") });
    const req = { body: { name: "" } };
    const statusMock = vi.fn().mockReturnThis();
    const jsonMock = vi.fn();
    const res = { status: statusMock, json: jsonMock };
    const next = vi.fn();

    validate(schema)(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Name is required" })
    );
  });

  it("can validate an alternate source, like req.params", () => {
    const schema = z.object({ id: z.string().regex(/^[0-9a-fA-F]{24}$/) });
    const req = { params: { id: "not-an-id" } };
    const statusMock = vi.fn().mockReturnThis();
    const jsonMock = vi.fn();
    const res = { status: statusMock, json: jsonMock };
    const next = vi.fn();

    validate(schema, "params")(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(statusMock).toHaveBeenCalledWith(400);
  });
});
