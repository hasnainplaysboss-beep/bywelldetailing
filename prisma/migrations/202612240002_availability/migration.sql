CREATE TABLE "Availability" (
  "id" TEXT NOT NULL DEFAULT 'default',
  "schedule" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Availability_pkey" PRIMARY KEY ("id")
);
