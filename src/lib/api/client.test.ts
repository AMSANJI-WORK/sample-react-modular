import { describe, it, expect } from "vitest";
import { z } from "zod";
import { ApiError, decode, notification } from "./client";
import cases from "./http-cases.json";
const schema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
});
describe("Transport boundary", () => {
  it.each(cases)("$case", ({ http, body, expect: result }) => {
    if (result === "cache") {
      expect(decode(http, body, schema)).toEqual({ id: "demo-1", version: 2 });
      return;
    }
    expect(() => decode(http, body, schema)).toThrow(ApiError);
    try {
      decode(http, body, schema);
    } catch (err) {
      expect(notification(err, false)).toBe(
        result.endsWith("-only") ? "local" : "global",
      );
      expect(notification(err, true)).toBe("offline");
      expect((err as ApiError).code).toBe(
        result === "reject-before-cache"
          ? "INVALID_RESPONSE"
          : body.errors?.[0]?.code,
      );
    }
  });
});
