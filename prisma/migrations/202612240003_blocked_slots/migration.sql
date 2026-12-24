CREATE TABLE "BlockedSlot" (
  "id" TEXT NOT NULL,
  "date" TEXT NOT NULL,
  "time" TEXT,
  "reason" TEXT NOT NULL DEFAULT 'External booking',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BlockedSlot_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "BlockedSlot_date_idx" ON "BlockedSlot"("date");
