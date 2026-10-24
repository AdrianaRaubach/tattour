-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ChargeType" AS ENUM ('DAILY_RATE', 'PERCENTAGE');

-- DropForeignKey
ALTER TABLE "Vacancy" DROP CONSTRAINT "Vacancy_tattooStudioId_fkey";

-- DropForeignKey
ALTER TABLE "_VacancyInfrastructure" DROP CONSTRAINT "_VacancyInfrastructure_A_fkey";

-- DropForeignKey
ALTER TABLE "_VacancyInfrastructure" DROP CONSTRAINT "_VacancyInfrastructure_B_fkey";

-- AlterTable
ALTER TABLE "TattooStudio" ADD COLUMN     "capacity" INTEGER NOT NULL DEFAULT 1;

-- DropTable
DROP TABLE "Vacancy";

-- DropTable
DROP TABLE "_VacancyInfrastructure";

-- CreateTable
CREATE TABLE "TattooStudioOpeningHour" (
    "id" TEXT NOT NULL,
    "tattooStudioId" TEXT NOT NULL,
    "weekday" INTEGER NOT NULL,
    "openTime" TEXT NOT NULL,
    "closeTime" TEXT NOT NULL,
    "dailyRate" DECIMAL(8,2),
    "percentageValue" DECIMAL(5,2),

    CONSTRAINT "TattooStudioOpeningHour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "tattooArtistId" TEXT NOT NULL,
    "tattooStudioId" TEXT NOT NULL,
    "chargeType" "ChargeType" NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "totalAmount" DECIMAL(10,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingDay" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "dailyRate" DECIMAL(8,2),
    "percentageValue" DECIMAL(5,2),

    CONSTRAINT "BookingDay_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TattooStudioOpeningHour_tattooStudioId_weekday_key" ON "TattooStudioOpeningHour"("tattooStudioId", "weekday");

-- CreateIndex
CREATE INDEX "BookingDay_date_idx" ON "BookingDay"("date");

-- CreateIndex
CREATE UNIQUE INDEX "BookingDay_bookingId_date_key" ON "BookingDay"("bookingId", "date");

-- AddForeignKey
ALTER TABLE "TattooStudioOpeningHour" ADD CONSTRAINT "TattooStudioOpeningHour_tattooStudioId_fkey" FOREIGN KEY ("tattooStudioId") REFERENCES "TattooStudio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tattooArtistId_fkey" FOREIGN KEY ("tattooArtistId") REFERENCES "TattooArtist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tattooStudioId_fkey" FOREIGN KEY ("tattooStudioId") REFERENCES "TattooStudio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingDay" ADD CONSTRAINT "BookingDay_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

