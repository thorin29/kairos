// Throws at build time if a client component ever imports this file, even
// indirectly. Without it the failure surfaces as webpack being unable to
// resolve Node's net and tls modules, which points nowhere useful.
import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { activityTracked } from "@/lib/activity-model";

// Prisma 7 requires an explicit driver adapter. Connection pooling is now
// handled by node-postgres rather than Prisma, and pg ships with no
// connection timeout at all, so the limits are set explicitly here.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 30_000,
});

// Next dev reloads modules on every edit; without this the process
// accumulates pools until Postgres refuses new clients.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const base =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

/**
 * The client everything uses (v0.733): the same, plus the Activity log. A
 * write to a followed record (activity-model.ts) made by a parent
 * (activity-context.ts) is noted after it succeeds, with the row as it was
 * before an update or delete. Everything else passes straight through.
 */
const SYNC_MODELS = new Set(["Event", "EventParticipant", "Task", "SubscribedReminder", "RecurringTask"]);
const SYNC_WRITES = new Set(["create", "createMany", "createManyAndReturn", "update", "updateMany", "updateManyAndReturn", "upsert", "delete", "deleteMany"]);

/**
 * Changed-row writes per model since the server started (0.878.0), so a
 * costly read can be kept until something it reads from changes. On
 * globalThis: the background timer and the pages may load this file
 * separately, and both must count into the same place.
 */
const writeCounts: Map<string, number> = ((globalThis as unknown as { __kairosWrites?: Map<string, number> }).__kairosWrites ??=
  new Map<string, number>());

/** The total writes to these models so far: equal twice means nothing changed in between. */
export function writesTo(models: readonly string[]): number {
  let n = 0;
  for (const m of models) n += writeCounts.get(m) ?? 0;
  return n;
}

/** Whether a write changed anything: a batch's count or returned rows; single-row writes always. */
function changedRows(result: unknown): boolean {
  if (Array.isArray(result)) return result.length > 0;
  if (result && typeof result === "object" && "count" in result && typeof (result as { count: unknown }).count === "number") {
    return (result as { count: number }).count > 0;
  }
  return true;
}

export const prisma = base.$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        const tracked = async () => {
          const { activityActor } = await import("@/lib/activity-context");
          const actor = await activityActor();
          if (!actor) return query(args);
          const { activityBefore, recordActivity } = await import("@/lib/activity");
          const db = base as unknown as Record<string, unknown>;
          const before = await activityBefore(db, model, operation, args as { where?: unknown });
          const result = await query(args);
          await recordActivity(db, actor, { model, operation, args, before, result });
          return result;
        };
        const result = await (activityTracked(model, operation) ? tracked() : query(args));
        // Phones refresh reminders and screens when these change (v0.772).
        // v0.872.1: only when rows actually changed. Every dashboard load runs
        // the task generators (createMany / updateMany that usually touch
        // nothing), so each load pinged every phone, whose refresh loaded the
        // dashboard again: a ping every ~20 s, forever, and phones fetching
        // in bursts of 100+ requests.
        if (SYNC_WRITES.has(operation) && changedRows(result)) {
          writeCounts.set(model, (writeCounts.get(model) ?? 0) + 1);
          if (SYNC_MODELS.has(model)) {
            void import("@/lib/push").then((m) => m.syncSoon(`${model}.${operation}`)).catch(() => undefined);
          }
        }
        return result;
      },
    },
  },
}) as unknown as PrismaClient;

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = base;
