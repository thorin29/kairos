-- v0.876.5: a drive past midnight now ends on the day it started, and the
-- next day starts where it ended. Write the last two weeks' visits again (the
-- visits timer redoes days with no snapshot, a few at a time); visits moved
-- by hand stay, as for a zone change.
DELETE FROM "PlaceSnapshot" WHERE day >= CURRENT_DATE - 14;
