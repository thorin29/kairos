-- BBB's 5 x 10 with another lift (0.915.0): which lift, the main lift it
-- follows, and its own training max. Empty for every program running now,
-- which keeps the 5 x 10 on the same lift as before.
ALTER TABLE "PersonProgram" ADD COLUMN IF NOT EXISTS "supplemental" JSONB NOT NULL DEFAULT '{}';
