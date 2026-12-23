-- Visits named when read (0.885.0). A visit keeps only the stop and the spot
-- under it; the confirmed place is worked out each time it's shown. Only a
-- visit moved by hand keeps a chosen place.
UPDATE "PlaceVisit" SET "placeNameId" = NULL, "altPlaceNameId" = NULL WHERE NOT "pinned";

-- Days with a visit that has no spot yet (it was matched to a place before)
-- are written again by the visits timer, which gives every stop its spot.
DELETE FROM "PlaceSnapshot" s
WHERE EXISTS (
  SELECT 1 FROM "PlaceVisit" v
  WHERE v."userId" = s."userId" AND v.day = s.day
    AND NOT v."pinned" AND v.zone IS NULL AND v."spotId" IS NULL
);
