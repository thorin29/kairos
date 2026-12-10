-- Fresh companion picks and the max-test week (v0.868).
ALTER TABLE "PersonProgram" ADD COLUMN "picks" JSONB NOT NULL DEFAULT '{}';
ALTER TABLE "PersonProgram" ADD COLUMN "maxTestWeek" DATE;
