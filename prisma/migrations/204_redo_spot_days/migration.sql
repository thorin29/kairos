-- Unnamed-spot days written again (0.879.4): a stop's zone is now voted by
-- its resting points, not the drive-in points on the street, so stops at
-- home that became unnamed spots become Home. The visits timer rewrites the
-- days; spots left with no visits are tidied. Visits moved by hand stay.
DELETE FROM "PlaceSnapshot" s
WHERE EXISTS (
  SELECT 1 FROM "PlaceVisit" v
  WHERE v."userId" = s."userId" AND v.day = s.day AND v."spotId" IS NOT NULL AND NOT v.pinned
);
