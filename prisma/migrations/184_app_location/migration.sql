-- v0.819: location from the Kairos app — zones kept in Kairos, people on
-- Family map without a Home Assistant entity, and steps/activity per point.
ALTER TABLE "PlacesPerson" ALTER COLUMN "entityId" DROP NOT NULL;

ALTER TABLE "PlacesZone" ADD COLUMN IF NOT EXISTS "lat" DOUBLE PRECISION;
ALTER TABLE "PlacesZone" ADD COLUMN IF NOT EXISTS "lng" DOUBLE PRECISION;
ALTER TABLE "PlacesZone" ADD COLUMN IF NOT EXISTS "radiusM" DOUBLE PRECISION;
ALTER TABLE "PlacesZone" ADD COLUMN IF NOT EXISTS "wifi" TEXT;

ALTER TABLE "LocationPoint" ADD COLUMN IF NOT EXISTS "steps" INTEGER;
ALTER TABLE "LocationPoint" ADD COLUMN IF NOT EXISTS "activity" TEXT;
