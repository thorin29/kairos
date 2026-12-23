-- History that leads into the current plan can count toward the progress
-- bars (0.886.2), switched per import on Admin → Bible → Import history.
ALTER TABLE "BibleImport" ADD COLUMN IF NOT EXISTS "countsProgress" BOOLEAN NOT NULL DEFAULT false;
