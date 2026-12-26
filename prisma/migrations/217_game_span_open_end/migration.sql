-- Game time (0.904.4): a session cut at the Ally's screen time keeps when the
-- game was really closed, so its times aren't made up.
ALTER TABLE "GameSpan" ADD COLUMN "openEnd" TIMESTAMP(3);
