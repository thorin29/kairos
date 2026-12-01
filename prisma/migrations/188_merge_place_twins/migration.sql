-- v0.827: merge places confirmed twice, and match stops Google names as an
-- already-confirmed place. Data only; no schema change.

-- 1. Twins: the same place saved more than once for the same people (family-
--    wide, or the same person's own): the same Google place, or the same name
--    within 150 m. The oldest is kept, at its own size.
CREATE TEMP TABLE place_twin AS
SELECT d.id AS dup, k.id AS keep
FROM "PlaceName" d
JOIN LATERAL (
  SELECT k.id
  FROM "PlaceName" k
  WHERE k.id <> d.id
    AND COALESCE(k."userId", '') = COALESCE(d."userId", '')
    AND (k."createdAt", k.id) < (d."createdAt", d.id)
    AND (
      (k."googlePlaceId" IS NOT NULL AND k."googlePlaceId" = d."googlePlaceId")
      OR (
        k.name IS NOT NULL AND d.name IS NOT NULL
        AND lower(trim(k.name)) = lower(trim(d.name))
        AND 111320 * sqrt(power(k.lat - d.lat, 2) + power((k.lng - d.lng) * cos(radians(d.lat)), 2)) <= 150
      )
    )
  ORDER BY k."createdAt", k.id
  LIMIT 1
) k ON true;

-- A keeper that is itself someone's twin: point at the oldest.
UPDATE place_twin t SET keep = t2.keep FROM place_twin t2 WHERE t.keep = t2.dup;
UPDATE place_twin t SET keep = t2.keep FROM place_twin t2 WHERE t.keep = t2.dup;
UPDATE place_twin t SET keep = t2.keep FROM place_twin t2 WHERE t.keep = t2.dup;

UPDATE "PlaceVisit" v SET "placeNameId" = t.keep FROM place_twin t WHERE v."placeNameId" = t.dup;
UPDATE "PlaceVisit" v SET "altPlaceNameId" = t.keep FROM place_twin t WHERE v."altPlaceNameId" = t.dup;
UPDATE "PlaceVisit" SET "altPlaceNameId" = NULL WHERE "altPlaceNameId" = "placeNameId";
UPDATE "PlacesNotifyRule" r SET "placeNameId" = t.keep FROM place_twin t WHERE r."placeNameId" = t.dup;
-- Inside/outside for the twin is worked out again on the next point.
DELETE FROM "PlacesAlertState" s USING place_twin t WHERE s."placeKey" = 'n:' || t.dup;
-- The keeper takes a type or address only the twin had.
UPDATE "PlaceName" k SET
  kind = COALESCE(k.kind, d.kind),
  address = COALESCE(k.address, d.address),
  "googlePlaceId" = COALESCE(k."googlePlaceId", d."googlePlaceId")
FROM place_twin t JOIN "PlaceName" d ON d.id = t.dup
WHERE k.id = t.keep;
DELETE FROM "PlaceName" p USING place_twin t WHERE p.id = t.dup;
DROP TABLE place_twin;

-- 2. Stops still waiting to be confirmed that Google names as a place already
--    confirmed, within 30 m (about 100 ft) past its edge: that place.
UPDATE "PlaceVisit" v
SET "placeNameId" = pn.id, "spotId" = NULL
FROM "PlaceSpot" s, "PlaceName" pn
WHERE v."spotId" = s.id
  AND v."placeNameId" IS NULL
  AND v.zone IS NULL
  AND v.pinned = false
  AND s."googlePlaceId" IS NOT NULL
  AND pn."googlePlaceId" = s."googlePlaceId"
  AND (pn."userId" IS NULL OR pn."userId" = v."userId")
  AND 111320 * sqrt(power(v.lat - pn.lat, 2) + power((v.lng - pn.lng) * cos(radians(pn.lat)), 2)) <= pn."radiusM" + 30;

DELETE FROM "PlaceSpot" s WHERE NOT EXISTS (SELECT 1 FROM "PlaceVisit" v WHERE v."spotId" = s.id);
