-- v0.825: SOS from the Kairos app.
CREATE TABLE IF NOT EXISTS "SosEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "silent" BOOLEAN NOT NULL DEFAULT false,
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "until" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3),
  "endedById" TEXT,
  "battery" INTEGER,
  "floors" DOUBLE PRECISION,
  "climbM" DOUBLE PRECISION,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SosEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "SosEvent_userId_endedAt_idx" ON "SosEvent"("userId", "endedAt");
DO $$ BEGIN
  ALTER TABLE "SosEvent" ADD CONSTRAINT "SosEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
