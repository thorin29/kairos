-- Health history (0.881.0): Admin → Health survives restarts. Each hour's
-- requests (by path and by phone) are added to here every 5 minutes; slow
-- requests, refresh pushes, busy phones and service problems are kept as
-- events. Requests and those events for 7 days, service problems for 90.
CREATE TABLE IF NOT EXISTS "HealthHour" (
  "hour" TIMESTAMP(3) NOT NULL,
  "paths" JSONB NOT NULL,
  "devices" JSONB NOT NULL,
  CONSTRAINT "HealthHour_pkey" PRIMARY KEY ("hour")
);

CREATE TABLE IF NOT EXISTS "HealthEvent" (
  "id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "at" TIMESTAMP(3) NOT NULL,
  "endedAt" TIMESTAMP(3),
  "key" TEXT,
  "text" TEXT NOT NULL,
  "data" JSONB,
  CONSTRAINT "HealthEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "HealthEvent_kind_at_idx" ON "HealthEvent"("kind", "at");
