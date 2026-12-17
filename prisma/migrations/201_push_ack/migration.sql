-- v0.876.13: the phone confirms a notification it showed; one handed over
-- but never shown is handed over again after 2 minutes. Past ones count as shown.
ALTER TABLE "PushMessage" ADD COLUMN IF NOT EXISTS "ackedAt" TIMESTAMP(3);
UPDATE "PushMessage" SET "ackedAt" = "deliveredAt" WHERE "deliveredAt" IS NOT NULL AND "ackedAt" IS NULL;
