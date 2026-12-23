-- The shared "Arm lift-off hold" is the Gerber lift-off (0.891): the same
-- pool movement (its library key is kept), named and described plainly.
UPDATE "PoolExercise"
SET "name" = 'Gerber lift-off hold',
    "about" = 'Back of your hand on your lower back, palm out, elbow bent (like reaching for a back pocket). Push the hand an inch or two off your back without twisting or leaning, and hold. Works the front of the rotator cuff. One arm per set, switching each set.'
WHERE "libraryKey" = 'arm-lift-off-hold'
  AND "ownerId" IS NULL
  AND "name" = 'Arm lift-off hold'
  AND NOT EXISTS (SELECT 1 FROM "PoolExercise" q WHERE q."name" = 'Gerber lift-off hold');
