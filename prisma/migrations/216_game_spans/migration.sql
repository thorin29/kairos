-- Game time (0.904): each day's game sessions as credited (collector 5.9.0+),
-- for start and end times.
CREATE TABLE "GameSpan" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" DATE NOT NULL,
  "game" TEXT NOT NULL,
  "source" TEXT,
  "platform" TEXT,
  "start" TIMESTAMP(3) NOT NULL,
  "end" TIMESTAMP(3) NOT NULL,
  "minutes" INTEGER NOT NULL DEFAULT 0,
  "capped" BOOLEAN NOT NULL DEFAULT false,
  "live" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "GameSpan_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "GameSpan_userId_date_idx" ON "GameSpan"("userId", "date");
ALTER TABLE "GameSpan" ADD CONSTRAINT "GameSpan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
