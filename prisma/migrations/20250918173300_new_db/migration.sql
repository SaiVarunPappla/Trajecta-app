/*
  Warnings:

  - Added the required column `toLocation` to the `trips` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "places" ADD COLUMN "amenities" TEXT;
ALTER TABLE "places" ADD COLUMN "openingHours" TEXT;
ALTER TABLE "places" ADD COLUMN "phoneNumber" TEXT;
ALTER TABLE "places" ADD COLUMN "photos" TEXT;
ALTER TABLE "places" ADD COLUMN "placeId" TEXT;
ALTER TABLE "places" ADD COLUMN "priceLevel" INTEGER;
ALTER TABLE "places" ADD COLUMN "reviews" TEXT;
ALTER TABLE "places" ADD COLUMN "website" TEXT;

-- CreateTable
CREATE TABLE "trip_activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startTime" DATETIME NOT NULL,
    "endTime" DATETIME NOT NULL,
    "location" TEXT,
    "type" TEXT NOT NULL,
    "cost" REAL,
    "bookingId" TEXT,
    "aiGenerated" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "trip_activities_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "trip_bookings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "providerName" TEXT,
    "bookingRef" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "cost" REAL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "bookingData" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "trip_bookings_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_trips" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "destination" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "budget" REAL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" TEXT NOT NULL DEFAULT 'planned',
    "fromLocation" TEXT,
    "toLocation" TEXT NOT NULL,
    "travelMode" TEXT,
    "duration" TEXT,
    "groupSize" INTEGER NOT NULL DEFAULT 1,
    "groupType" TEXT,
    "preferences" TEXT,
    "budgetRange" TEXT,
    "weatherData" TEXT,
    "aiItinerary" TEXT,
    "emergencyContacts" TEXT,
    "calendarEventId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "trips_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_trips" ("budget", "createdAt", "description", "destination", "endDate", "id", "startDate", "status", "title", "updatedAt", "userId") SELECT "budget", "createdAt", "description", "destination", "endDate", "id", "startDate", "status", "title", "updatedAt", "userId" FROM "trips";
DROP TABLE "trips";
ALTER TABLE "new_trips" RENAME TO "trips";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
