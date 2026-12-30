-- Sport feeds (0.920.0): the days each person plays, and "I'm playing" on a
-- single game on another day.
ALTER TABLE "ExternalCalendar" ADD COLUMN IF NOT EXISTS "playDays" JSONB NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS "SportPlaying" (
  "id" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" DATE NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SportPlaying_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "SportPlaying_eventId_userId_date_key" ON "SportPlaying"("eventId", "userId", "date");
CREATE INDEX IF NOT EXISTS "SportPlaying_userId_date_idx" ON "SportPlaying"("userId", "date");
DO $$ BEGIN
  ALTER TABLE "SportPlaying" ADD CONSTRAINT "SportPlaying_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "SportPlaying" ADD CONSTRAINT "SportPlaying_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
