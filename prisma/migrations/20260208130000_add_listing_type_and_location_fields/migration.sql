-- Add found/lost listing type and structured location fields
ALTER TABLE "FoundID" ADD COLUMN "listingType" TEXT NOT NULL DEFAULT 'found';
ALTER TABLE "FoundID" ADD COLUMN "county" TEXT NOT NULL DEFAULT '';
ALTER TABLE "FoundID" ADD COLUMN "city" TEXT NOT NULL DEFAULT '';

-- Backfill structured location when possible from existing location string
UPDATE "FoundID"
SET "city" = CASE
  WHEN instr("locationFound", ',') > 0
    THEN trim(substr("locationFound", 1, instr("locationFound", ',') - 1))
  ELSE "city"
END,
"county" = CASE
  WHEN instr("locationFound", ',') > 0
    THEN trim(substr("locationFound", instr("locationFound", ',') + 1))
  ELSE "county"
END
WHERE "city" = '' OR "county" = '';

CREATE INDEX "FoundID_listingType_idx" ON "FoundID"("listingType");
CREATE INDEX "FoundID_county_city_idx" ON "FoundID"("county", "city");
