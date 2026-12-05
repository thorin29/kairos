-- Family reward events were created as OTHER, which the calendar shows as
-- "Medical / Dental". Re-tag them as ordinary events (APPOINTMENT, shown as
-- "Event"). Only events linked from a CoopProposal that are still OTHER with
-- no custom type, so real medical/dental events and any a parent re-typed are
-- untouched. Idempotent.
UPDATE "Event" SET "kind" = 'APPOINTMENT'
WHERE "kind" = 'OTHER'
  AND "eventTypeId" IS NULL
  AND "id" IN (SELECT "eventId" FROM "CoopProposal" WHERE "eventId" IS NOT NULL);
