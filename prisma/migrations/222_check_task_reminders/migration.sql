-- Check-and-replace tasks' reminders (0.919.0), copied onto each check.
ALTER TABLE "CheckTask" ADD COLUMN IF NOT EXISTS "dueMinute" INTEGER;
ALTER TABLE "CheckTask" ADD COLUMN IF NOT EXISTS "reminders" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];
