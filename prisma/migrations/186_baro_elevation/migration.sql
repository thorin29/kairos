-- v0.823: elevation from the phone's barometer on hikes and trips.
ALTER TABLE "LocationPoint" ADD COLUMN IF NOT EXISTS "baroM" DOUBLE PRECISION;
ALTER TABLE "WorkoutTrack" ADD COLUMN IF NOT EXISTS "elevSource" TEXT;
ALTER TABLE "BackpackDay" ADD COLUMN IF NOT EXISTS "elevSource" TEXT;
