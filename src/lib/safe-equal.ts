import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Compare two secrets in constant time (any length). */
export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
