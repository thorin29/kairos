-- Where each lift on a rep scheme starts in a new program (v0.866).
ALTER TABLE "PersonProgram" ADD COLUMN "startWeights" JSONB NOT NULL DEFAULT '{}';
