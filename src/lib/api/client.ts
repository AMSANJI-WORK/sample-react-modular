import { z } from "zod";
const envelope = z.object({
  statusCode: z.number().int(),
  success: z.boolean(),
  message: z.string().nullable(),
  data: z.unknown(),
  errors: z
    .array(z.object({ code: z.string(), message: z.string() }))
    .nullable(),
});
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly data?: unknown,
    readonly correlationId?: string,
  ) {
    super(code);
  }
}
export function decode<T>(
  status: number,
  raw: unknown,
  schema: z.ZodType<T>,
  trace?: string,
) {
  const parsed = envelope.safeParse(raw);
  if (
    !parsed.success ||
    parsed.data.statusCode !== status ||
    parsed.data.success !== (status >= 200 && status < 300)
  )
    throw new ApiError(status, "INVALID_RESPONSE", undefined, trace);
  const body = parsed.data;
  if (!body.success)
    throw new ApiError(
      status,
      body.errors?.[0]?.code ?? "FAILED",
      body.data,
      trace,
    );
  const payload = schema.safeParse(body.data);
  if (!payload.success || body.errors !== null)
    throw new ApiError(status, "INVALID_RESPONSE", undefined, trace);
  return payload.data;
}
export async function get<T>(
  path: string,
  schema: z.ZodType<T>,
  signal: AbortSignal,
) {
  const response = await fetch(path, { signal });
  return decode(
    response.status,
    await response.json().catch(() => null),
    schema,
    response.headers.get("X-Correlation-Id") ?? undefined,
  );
}
export function notification(error: unknown, offline: boolean) {
  if (offline) return "offline";
  if (
    error instanceof ApiError &&
    ["INVALID_QUANTITY", "STALE_VERSION"].includes(error.code)
  )
    return "local";
  return "global";
}
