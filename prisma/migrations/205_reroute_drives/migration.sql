-- Drives drawn again (0.879.5): stretches that didn't fit a road are asked
-- again with closer waypoints, fuzzy fixes are left out of the question, and
-- a drive from a resting phone starts when they left. Cached road paths are
-- dropped (asked again when viewed, within the daily limits), and the last
-- two weeks' visits are written again for the new leaving times.
DELETE FROM "SnappedPath";
DELETE FROM "PlaceSnapshot" WHERE day >= CURRENT_DATE - 14;
