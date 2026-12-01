-- v0.827.1: every saved place is for the whole family. Places saved "just for"
-- one person become everyone's, and copies of the same place (one person's and
-- the family's, or two people's) merge. Data only; no schema change.

-- 1. Twins across people: the same Google place, or the same name within
--    150 m. Kept: the family-wide one, else the oldest, at its own size.
CREATE TEMP TABLE place_twin AS
SELECT d.id AS dup, k.id AS keep
FROM "PlaceName" d
JOIN LATERAL (
  SELECT k.id
  FROM "PlaceName" k
  WHERE k.id <> d.id
    AND (k."userId" IS NOT NULL, k."createdAt", k.id) < (d."userId" IS NOT NULL, d."createdAt", d.id)
    AND (
      (k."googlePlaceId" IS NOT NULL AND k."googlePlaceId" = d."googlePlaceId")
      OR (
        k.name IS NOT NULL AND d.name IS NOT NULL
        AND lower(trim(k.name)) = lower(trim(d.name))
        AND 111320 * sqrt(power(k.lat - d.lat, 2) + power((k.lng - d.lng) * cos(radians(d.lat)), 2)) <= 150
      )
    )
  ORDER BY k."userId" IS NOT NULL, k."createdAt", k.id
  LIMIT 1
) k ON true;

UPDATE place_twin t SET keep = t2.keep FROM place_twin t2 WHERE t.keep = t2.dup;
UPDATE place_twin t SET keep = t2.keep FROM place_twin t2 WHERE t.keep = t2.dup;
UPDATE place_twin t SET keep = t2.keep FROM place_twin t2 WHERE t.keep = t2.dup;

UPDATE "PlaceVisit" v SET "placeNameId" = t.keep FROM place_twin t WHERE v."placeNameId" = t.dup;
UPDATE "PlaceVisit" v SET "altPlaceNameId" = t.keep FROM place_twin t WHERE v."altPlaceNameId" = t.dup;
UPDATE "PlaceVisit" SET "altPlaceNameId" = NULL WHERE "altPlaceNameId" = "placeNameId";
UPDATE "PlacesNotifyRule" r SET "placeNameId" = t.keep FROM place_twin t WHERE r."placeNameId" = t.dup;
DELETE FROM "PlacesAlertState" s USING place_twin t WHERE s."placeKey" = 'n:' || t.dup;
UPDATE "PlaceName" k SET
  kind = COALESCE(k.kind, d.kind),
  address = COALESCE(k.address, d.address),
  "googlePlaceId" = COALESCE(k."googlePlaceId", d."googlePlaceId")
FROM place_twin t JOIN "PlaceName" d ON d.id = t.dup
WHERE k.id = t.keep;
DELETE FROM "PlaceName" p USING place_twin t WHERE p.id = t.dup;
DROP TABLE place_twin;

-- 2. Everyone's.
UPDATE "PlaceName" SET "userId" = NULL WHERE "userId" IS NOT NULL;

-- 3. Stops waiting to be confirmed that Google names as a confirmed place,
--    within 30 m (about 100 ft) past its edge (now that more places count).
UPDATE "PlaceVisit" v
SET "placeNameId" = pn.id, "spotId" = NULL
FROM "PlaceSpot" s, "PlaceName" pn
WHERE v."spotId" = s.id
  AND v."placeNameId" IS NULL
  AND v.zone IS NULL
  AND v.pinned = false
  AND s."googlePlaceId" IS NOT NULL
  AND pn."googlePlaceId" = s."googlePlaceId"
  AND 111320 * sqrt(power(v.lat - pn.lat, 2) + power((v.lng - pn.lng) * cos(radians(pn.lat)), 2)) <= pn."radiusM" + 30;

DELETE FROM "PlaceSpot" s WHERE NOT EXISTS (SELECT 1 FROM "PlaceVisit" v WHERE v."spotId" = s.id);
