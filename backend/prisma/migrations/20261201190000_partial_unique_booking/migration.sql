-- Drop the unconditional unique index
DROP INDEX IF EXISTS "Booking_courtId_date_startTime_key";

-- Create partial unique index: prevents duplicate active bookings for the same slot,
-- but allows new bookings when a previous booking was CANCELLED.
CREATE UNIQUE INDEX "Booking_courtId_date_startTime_key" 
ON "Booking"("courtId", "date", "startTime") 
WHERE "status" != 'CANCELLED';
