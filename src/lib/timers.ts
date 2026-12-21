import "server-only";

const EVERY_MS = 5 * 60_000;
let started = false;

/** The background timer (see src/instrumentation.ts). */
export function startTimers(): void {
  if (started) return;
  started = true;
  // Six hours back on start (v0.876.13): notifications held for quiet hours
  // that came due while the server was down still get their ping.
  let last = new Date(Date.now() - 6 * 3_600_000);
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    const since = last;
    const tickAt = new Date();
    try {
      const { checkStale } = await import("@/lib/places/safety");
      await checkStale();
    } catch (e) {
      console.warn(`[timers] safety check failed: ${(e as Error).message}`);
    }
    try {
      // Drives on phones that went quiet after parking (v0.859).
      const { checkDriveEnds } = await import("@/lib/places/drives");
      await checkDriveEnds();
    } catch (e) {
      console.warn(`[timers] drive check failed: ${(e as Error).message}`);
    }
    try {
      const { morningChoreTurns } = await import("@/lib/notify-news");
      await morningChoreTurns();
    } catch (e) {
      console.warn(`[timers] chore turns failed: ${(e as Error).message}`);
    }
    try {
      const { backpackingTick } = await import("@/lib/workouts/backpacking");
      await backpackingTick();
    } catch (e) {
      console.warn(`[timers] backpacking failed: ${(e as Error).message}`);
    }
    try {
      // Misses that can't come back, once a day (0.878.0): the busy reads skip them.
      const { expireOldTasks } = await import("@/lib/tasks/expire");
      await expireOldTasks();
    } catch (e) {
      console.warn(`[timers] expire tasks failed: ${(e as Error).message}`);
    }
    try {
      // Places page (v0.795): write finished days as visits, a few per run.
      const { snapshotTick } = await import("@/lib/places/visits");
      await snapshotTick();
    } catch (e) {
      console.warn(`[timers] visit snapshot failed: ${(e as Error).message}`);
    }
    try {
      // Plan what's next (v0.875): a program planned in a cycle's last week
      // starts once that cycle has ended. Once: it clears its own plan.
      const { startPlannedPrograms } = await import("@/lib/workouts/program-run");
      await startPlannedPrograms();
    } catch (e) {
      console.warn(`[timers] planned programs failed: ${(e as Error).message}`);
    }
    try {
      // Connected services (0.880.0): game collector, Home Assistant's Xbox
      // integration and Steam as it sees them, and ice-time.
      const { checkServices } = await import("@/lib/services");
      await checkServices();
    } catch (e) {
      console.warn(`[timers] service check failed: ${(e as Error).message}`);
    }
    try {
      // Admin → Health's counts into the database (0.881.0), so a restart keeps them.
      const { saveHealth } = await import("@/lib/health-store");
      await saveHealth();
    } catch (e) {
      console.warn(`[timers] health save failed: ${(e as Error).message}`);
    }
    try {
      const { pingDue } = await import("@/lib/push");
      await pingDue(since);
      // Moved on only once sent (0.877.2): a failed pass is tried again with
      // the same window next time, so no held notification misses its buzz.
      last = tickAt;
    } catch (e) {
      console.warn(`[timers] held notifications failed: ${(e as Error).message}`);
    }
    running = false;
  };
  setInterval(() => void tick(), EVERY_MS).unref();
}
