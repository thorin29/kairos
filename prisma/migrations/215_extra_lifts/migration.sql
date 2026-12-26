-- Lift more (0.903): the extra lifts a person keeps per muscle group,
-- offered after a day's last lift. "items" is pool movement ids, in order.
CREATE TABLE "ExtraLiftList" (
  "userId" TEXT NOT NULL,
  "muscleGroup" TEXT NOT NULL,
  "items" JSONB NOT NULL DEFAULT '[]',
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ExtraLiftList_pkey" PRIMARY KEY ("userId", "muscleGroup")
);
ALTER TABLE "ExtraLiftList" ADD CONSTRAINT "ExtraLiftList_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
