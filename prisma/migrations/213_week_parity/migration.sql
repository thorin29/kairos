-- Alternating workouts (0.898): a program entry shown only in every other
-- week (0 or 1, by src/lib/workouts/week-parity.ts); null shows every week.
-- Novice programs alternate Workout A and B, so a weekday holds both and
-- each week shows one.
ALTER TABLE "PlannedWorkout" ADD COLUMN "weekParity" INTEGER;
