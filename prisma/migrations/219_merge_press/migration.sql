-- 0.908.0: "Overhead press" (from the movement library) and "Shoulder press"
-- (from the starting catalog) are the same barbell lift. Merge them into the
-- one with more logged sets, keeping its name: every set, plan entry, workout
-- movement and stored id (program picks and training maxes, lift lists,
-- rotations, shared plans) moves over, the library tags carry across so the
-- library doesn't add it back, and the other is switched off. Runs once;
-- does nothing where either is missing.
DO $$
DECLARE
  f TEXT;
  t TEXT;
  x TEXT;
  nf INT;
  nt INT;
  tbl TEXT;
  col TEXT;
BEGIN
  SELECT id INTO f FROM "PoolExercise"
    WHERE "ownerId" IS NULL AND "isActive" AND lower(trim(name)) = 'overhead press' LIMIT 1;
  SELECT id INTO t FROM "PoolExercise"
    WHERE "ownerId" IS NULL AND "isActive" AND lower(trim(name)) = 'shoulder press' LIMIT 1;
  IF f IS NULL OR t IS NULL OR f = t THEN
    RETURN;
  END IF;
  SELECT count(*) INTO nf FROM "SessionSet" WHERE "poolExerciseId" = f;
  SELECT count(*) INTO nt FROM "SessionSet" WHERE "poolExerciseId" = t;
  IF nf > nt THEN
    x := f; f := t; t := x;
  END IF;

  UPDATE "SessionSet" SET "poolExerciseId" = t WHERE "poolExerciseId" = f;
  UPDATE "SessionSet" SET "swappedFromId" = t WHERE "swappedFromId" = f;
  DELETE FROM "PlannedExercise" pe
    WHERE pe."poolExerciseId" = f
      AND EXISTS (SELECT 1 FROM "PlannedExercise" o WHERE o."plannedWorkoutId" = pe."plannedWorkoutId" AND o."poolExerciseId" = t);
  UPDATE "PlannedExercise" SET "poolExerciseId" = t WHERE "poolExerciseId" = f;
  UPDATE "HiitWorkoutMovement" SET "poolExerciseId" = t WHERE "poolExerciseId" = f;

  -- Ids kept inside JSON: a cuid only ever appears as itself.
  FOR tbl, col IN SELECT * FROM (VALUES
    ('PersonProgram', 'picks'), ('PersonProgram', 'trainingMaxes'), ('PersonProgram', 'startWeights'),
    ('PersonProgram', 'lastRaises'), ('PersonProgram', 'nextPlan'), ('PersonProgram', 'previousPlan'),
    ('ProgramVersion', 'setup'), ('ExtraLiftList', 'items'), ('PlannedWorkout', 'core'),
    ('CoreWorkout', 'moves'), ('WarmupRoutine', 'steps'), ('SharedPlan', 'file'),
    ('HiitWorkout', 'scaled'), ('HittLog', 'state')
  ) AS v(t, c)
  LOOP
    EXECUTE format(
      'UPDATE %I SET %I = replace(%I::text, $1, $2)::jsonb WHERE %I::text LIKE ''%%'' || $1 || ''%%''',
      tbl, col, col, col
    ) USING f, t;
  END LOOP;
  UPDATE "DayExtra" SET "ref" = replace("ref", f, t) WHERE "ref" LIKE '%' || f || '%';

  UPDATE "PoolExercise" k SET
    "libraryKey" = COALESCE(k."libraryKey", o."libraryKey"),
    "about" = COALESCE(k."about", o."about"),
    "pattern" = COALESCE(k."pattern", o."pattern"),
    "equipment" = COALESCE(k."equipment", o."equipment"),
    "muscleGroup" = COALESCE(k."muscleGroup", o."muscleGroup")
  FROM "PoolExercise" o
  WHERE k.id = t AND o.id = f;
  UPDATE "PoolExercise" SET "isActive" = false WHERE id = f;
END $$;
