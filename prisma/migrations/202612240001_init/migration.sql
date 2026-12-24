CREATE TABLE "Service" (
 "id" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT NOT NULL DEFAULT '',
 "pricePence" INTEGER NOT NULL, "duration" TEXT NOT NULL DEFAULT '1 hour',
 "active" BOOLEAN NOT NULL DEFAULT true, "sortOrder" INTEGER NOT NULL DEFAULT 0,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Booking" (
 "id" TEXT NOT NULL, "serviceId" TEXT NOT NULL, "serviceName" TEXT NOT NULL,
 "pricePence" INTEGER NOT NULL, "date" TEXT NOT NULL, "time" TEXT NOT NULL,
 "slotKey" TEXT, "name" TEXT NOT NULL, "phone" TEXT NOT NULL, "registration" TEXT NOT NULL,
 "carMake" TEXT, "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Booking_slotKey_key" ON "Booking"("slotKey");
CREATE INDEX "Booking_date_status_idx" ON "Booking"("date","status");
CREATE INDEX "Booking_createdAt_idx" ON "Booking"("createdAt");
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;