-- Mobility rotation (0.905): a Mobility day's routines to rotate, one a week.
ALTER TABLE "PlannedWorkout" ADD COLUMN "routineRotation" JSONB;
