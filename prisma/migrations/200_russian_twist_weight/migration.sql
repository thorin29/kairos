-- v0.876.11: Russian twists log a weight (optional: blank is bodyweight), as
-- they're often done holding a ball, plate or dumbbell. The pool movement
-- goes back to its category's default (weight); past sets are unchanged.
UPDATE "PoolExercise" SET "metric" = NULL
WHERE lower("name") = 'russian twist' AND "metric" = 'REPS' AND "category" = 'WEIGHTS';
UPDATE "PlannedExercise" pe SET "metric" = 'WEIGHT'
FROM "PoolExercise" p
WHERE p.id = pe."poolExerciseId" AND lower(p."name") = 'russian twist' AND pe."metric" = 'REPS';
