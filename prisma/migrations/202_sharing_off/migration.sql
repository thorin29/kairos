-- Share my location switched off on a phone (0.877.0): Family map greys out
-- their last spot and says since when, instead of showing it as current.
ALTER TABLE "PlacesPerson" ADD COLUMN "sharingOffAt" TIMESTAMP(3);
