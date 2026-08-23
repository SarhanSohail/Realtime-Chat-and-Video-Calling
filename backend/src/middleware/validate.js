/**
 * Validates req[source] (default: req.body) against a zod schema. On
 * success, req[source] is replaced with the parsed (and coerced/trimmed)
 * data so downstream handlers can trust its shape. On failure, responds
 * 400 with the first validation error.
 */
export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const firstIssue = result.error.issues[0];
      return res.status(400).json({
        message: firstIssue?.message || "Invalid request data",
        issues: result.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req[source] = result.data;
    next();
  };
}
