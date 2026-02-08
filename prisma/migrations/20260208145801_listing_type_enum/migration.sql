-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_FoundID" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "listingType" TEXT NOT NULL DEFAULT 'found',
    "idType" TEXT NOT NULL,
    "nameOnId" TEXT NOT NULL,
    "county" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "locationFound" TEXT NOT NULL,
    "dateFound" DATETIME NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FoundID_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_FoundID" ("city", "county", "createdAt", "dateFound", "description", "id", "idType", "imageUrl", "listingType", "locationFound", "nameOnId", "status", "updatedAt", "userId") SELECT "city", "county", "createdAt", "dateFound", "description", "id", "idType", "imageUrl", "listingType", "locationFound", "nameOnId", "status", "updatedAt", "userId" FROM "FoundID";
DROP TABLE "FoundID";
ALTER TABLE "new_FoundID" RENAME TO "FoundID";
CREATE INDEX "FoundID_userId_idx" ON "FoundID"("userId");
CREATE INDEX "FoundID_status_idx" ON "FoundID"("status");
CREATE INDEX "FoundID_idType_idx" ON "FoundID"("idType");
CREATE INDEX "FoundID_listingType_idx" ON "FoundID"("listingType");
CREATE INDEX "FoundID_county_city_idx" ON "FoundID"("county", "city");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
