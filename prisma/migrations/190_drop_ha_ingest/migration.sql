-- v0.828: Home Assistant no longer sends locations to Kairos; the Kairos app
-- shares them. Past points from Home Assistant stay.
ALTER TABLE "PlacesPerson" DROP COLUMN IF EXISTS "entityId";
DELETE FROM "AppSetting" WHERE key IN ('places.ingestTokenHash', 'places.ingestTokenCreatedAt', 'places.unlinked');
