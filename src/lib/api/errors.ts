import { endTiming, serverTiming } from "@/lib/api/timing";
import { NextResponse } from "next/server";

/**
 * One error envelope for the whole `/api/v1` surface, so the mobile client has
 * a single error path (docs/API.md "Errors"). The HTTP status mirrors the code.
 * Messages are human-readable but must never leak internals or say which of
 * identifier/secret was wrong — matching the web login's behavior.
 */
export type ApiErrorCode =
  | "unauthenticated"
  | "missing_bearer"
  | "invalid_token"
  | "device_revoked"
  | "device_expired"
  | "forbidden"
  | "not_found"
  | "rate_limited"
  | "reauth_required"
  | "validation"
  | "conflict"
  | "server"
  /** 0.884.0: an app build older than MIN_CLIENT_BUILD. 503 so an old app
   *  keeps its queued changes (it retries 5xx, drops other 4xx) until updated. */
  | "update_required";

const STATUS: Record<ApiErrorCode, number> = {
  unauthenticated: 401,
  missing_bearer: 401,
  invalid_token: 401,
  device_revoked: 401,
  device_expired: 401,
  forbidden: 403,
  not_found: 404,
  rate_limited: 429,
  reauth_required: 401,
  validation: 422,
  conflict: 409,
  server: 500,
  update_required: 503,
};

type ErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    fields?: Record<string, string>;
  };
};

export function apiError(
  code: ApiErrorCode,
  message: string,
  extra?: { fields?: Record<string, string>; retryAfterSec?: number },
): NextResponse {
  const body: ErrorBody = { error: { code, message } };
  if (extra?.fields) body.error.fields = extra.fields;
  const res = NextResponse.json(body, { status: STATUS[code], headers: serverTiming(endTiming(STATUS[code], null)) });
  if (extra?.retryAfterSec && extra.retryAfterSec > 0) {
    res.headers.set("Retry-After", String(extra.retryAfterSec));
  }
  return res;
}

/** A successful JSON response. The client tolerates unknown fields, so adding
 *  fields is always safe within v1. */
export function apiOk(data: unknown, status = 200): NextResponse {
  // v0.872: serialized here, so a slow or large response logs its size.
  const text = JSON.stringify(data) ?? "null";
  const ms = endTiming(status, Buffer.byteLength(text));
  return new NextResponse(text, { status, headers: { "content-type": "application/json", ...serverTiming(ms) } });
}
