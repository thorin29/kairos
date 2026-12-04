-- v0.839: tasks get a due time and several reminders, each minutes before it.
-- The old single alert time of day becomes a no-time reminder ("On the day at").
ALTER TABLE "Task" ADD COLUMN IF NOT EXISTS "dueMinute" INTEGER;
ALTER TABLE "Task" ADD COLUMN IF NOT EXISTS "reminders" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];
ALTER TABLE "RecurringTask" ADD COLUMN IF NOT EXISTS "dueMinute" INTEGER;
ALTER TABLE "RecurringTask" ADD COLUMN IF NOT EXISTS "reminders" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];

UPDATE "Task" SET "reminders" = ARRAY[-"notifyMinutes"]
  WHERE "notifyMinutes" IS NOT NULL AND cardinality("reminders") = 0;
UPDATE "RecurringTask" SET "reminders" = ARRAY[-"notifyMinutes"]
  WHERE "notifyMinutes" IS NOT NULL AND cardinality("reminders") = 0;
