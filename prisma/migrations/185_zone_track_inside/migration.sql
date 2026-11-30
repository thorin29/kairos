-- v0.820: per zone, whether the app keeps recording paths inside it.
ALTER TABLE "PlacesZone" ADD COLUMN IF NOT EXISTS "trackInside" BOOLEAN NOT NULL DEFAULT false;
