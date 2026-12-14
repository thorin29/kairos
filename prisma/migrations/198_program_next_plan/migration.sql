-- What comes after a program's cycle, planned during its last week (v0.875).
ALTER TABLE "PersonProgram" ADD COLUMN IF NOT EXISTS "nextPlan" JSONB;
