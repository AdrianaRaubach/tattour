-- AlterEnum
ALTER TYPE "BookingStatus" ADD VALUE 'NO_SHOW';

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'BOOKING_NO_SHOW';

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cancelledBy" "ProfileRole",
ADD COLUMN     "penaltyAmount" DECIMAL(10,2),
ADD COLUMN     "penaltyPercentage" INTEGER;

