-- A missed attempt (0.928.0): a Max test single tried and not made. Kept
-- apart from the logged sets, so it's never a lift, a best, a max or a chart
-- point; the logger shows it in its place among the day's sets.
CREATE TABLE IF NOT EXISTS "MissedSet" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" DATE NOT NULL,
  "slot" TEXT NOT NULL,
  "poolExerciseId" TEXT NOT NULL,
  "position" INTEGER NOT NULL,
  "weight" DOUBLE PRECISION NOT NULL,
  "unit" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MissedSet_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "MissedSet_userId_date_slot_idx" ON "MissedSet"("userId", "date", "slot");
DO $$ BEGIN
  ALTER TABLE "MissedSet" ADD CONSTRAINT "MissedSet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
