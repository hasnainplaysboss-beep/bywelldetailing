-- Create the service catalogue and booking tables.
CREATE TABLE "Service" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "pricePence" INTEGER NOT NULL,
  "duration" TEXT NOT NULL DEFAULT '1 hour',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Booking" (
  "id" TEXT NOT NULL,
  "serviceId" TEXT NOT NULL,
  "serviceName" TEXT NOT NULL,
  "pricePence" INTEGER NOT NULL,
  "date" TEXT NOT NULL,
  "time" TEXT NOT NULL,
  "slotKey" TEXT,
  "name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "registration" TEXT NOT NULL,
  "carMake" TEXT,
  "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Booking_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Booking_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Booking_slotKey_key" ON "Booking"("slotKey");
CREATE INDEX "Booking_date_status_idx" ON "Booking"("date", "status");

-- Add the three starter services shown in the website.
INSERT INTO "Service" ("id", "name", "description", "pricePence", "duration", "active", "sortOrder", "updatedAt")
VALUES
  ('mini-valet', 'Mini Valet', 'A freshen-up inside and out to get your car looking its best.', 2500, '45 mins', true, 0, CURRENT_TIMESTAMP),
  ('full-valet', 'Full Valet', 'A thorough top-to-bottom clean for a beautifully refreshed finish.', 5500, '2 hours', true, 1, CURRENT_TIMESTAMP),
  ('outside-clean', 'Outside Clean', 'A careful exterior wash and finish that brings back the shine.', 2000, '30 mins', true, 2, CURRENT_TIMESTAMP);
