-- USMC HITT (0.902): a day's session as it goes — sections ticked, lift
-- sets entered, circuit rounds done — and the session it was logged as.
CREATE TABLE "HittLog" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" DATE NOT NULL,
  "type" TEXT NOT NULL,
  "n" INTEGER NOT NULL,
  "state" JSONB NOT NULL DEFAULT '{}',
  "sessionId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "HittLog_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "HittLog_userId_date_type_key" ON "HittLog"("userId", "date", "type");
ALTER TABLE "HittLog" ADD CONSTRAINT "HittLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
