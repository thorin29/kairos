-- Drives drawn piece by piece (0.884.0): every cached road path is asked
-- again with the new method the next time its day is viewed.
DELETE FROM "SnappedPath";
