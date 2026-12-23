-- Reading history from before Kairos (0.886.0): Admin → Bible → Import history.
-- Imported reads are BibleRead rows with source "history" and the upload's id;
-- finished plans from history carry it too, so an upload can be removed.
ALTER TABLE "BibleRead" ADD COLUMN IF NOT EXISTS "importId" TEXT;
CREATE INDEX IF NOT EXISTS "BibleRead_importId_idx" ON "BibleRead"("importId");
ALTER TABLE "ReadingPlanDone" ADD COLUMN IF NOT EXISTS "importId" TEXT;

CREATE TABLE IF NOT EXISTS "BibleImport" (
  "id" TEXT NOT NULL,
  "scope" TEXT NOT NULL,
  "ownerId" TEXT,
  "name" TEXT NOT NULL,
  "firstOn" DATE,
  "lastOn" DATE,
  "days" INTEGER NOT NULL,
  "chapters" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BibleImport_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "BibleImport_scope_idx" ON "BibleImport"("scope");
