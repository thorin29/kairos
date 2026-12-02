-- v0.830: the family goal's lifecycle. Voting closes on a set day, the winner
-- is picked from the votes, and at month end it is marked Earned or Missed.
-- An earned reward is planned and then marked done, and stays in the history.
ALTER TYPE "CoopStatus" ADD VALUE IF NOT EXISTS 'EARNED';
ALTER TYPE "CoopStatus" ADD VALUE IF NOT EXISTS 'MISSED';

ALTER TABLE "CoopProposal" ADD COLUMN IF NOT EXISTS "plannedFor" TIMESTAMP(3);
ALTER TABLE "CoopProposal" ADD COLUMN IF NOT EXISTS "plannedAllDay" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "CoopProposal" ADD COLUMN IF NOT EXISTS "eventId" TEXT;
ALTER TABLE "CoopProposal" ADD COLUMN IF NOT EXISTS "doneAt" TIMESTAMP(3);

-- Rewards already handed out count as done when they were last changed.
UPDATE "CoopProposal" SET "doneAt" = "updatedAt" WHERE status = 'GRANTED' AND "doneAt" IS NULL;
