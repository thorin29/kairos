-- Check-and-replace tasks (0.918.0): checked at set months after the last
-- replacement, replaced by a last one, one open task at a time.
CREATE TABLE IF NOT EXISTS "CheckTask" (
  "id" TEXT NOT NULL,
  "clientId" TEXT,
  "userId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "checkMonths" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
  "replaceMonths" INTEGER NOT NULL,
  "lastReplacedOn" DATE NOT NULL,
  "step" INTEGER NOT NULL DEFAULT 0,
  "history" JSONB NOT NULL DEFAULT '[]',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CheckTask_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "CheckTask_userId_active_idx" ON "CheckTask"("userId", "active");
CREATE UNIQUE INDEX IF NOT EXISTS "CheckTask_userId_clientId_key" ON "CheckTask"("userId", "clientId");
DO $$ BEGIN
  ALTER TABLE "CheckTask" ADD CONSTRAINT "CheckTask_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
