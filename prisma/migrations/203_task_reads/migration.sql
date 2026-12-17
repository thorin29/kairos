-- Heavy reads (0.878.0).
-- Misses that can't come back are marked, so the busy reads skip them; the
-- background timer marks them once a day (rows stay PENDING for reports).
ALTER TABLE "Task" ADD COLUMN "expiredAt" TIMESTAMP(3);

-- Completed tasks by when they were done (progress and bonus totals).
CREATE INDEX "Task_status_completedAt_idx" ON "Task"("status", "completedAt");

-- Family map zones seen lately (notification settings, zone colours).
CREATE INDEX "LocationPoint_at_idx" ON "LocationPoint"("at");
