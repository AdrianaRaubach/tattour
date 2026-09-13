/*
  Warnings:

  - Changed the type of `kind` on the `TattooStudioAdditionalInformation` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "TattooStudioInformationKind" AS ENUM ('STANDARD_FACILITIES', 'AMENITIES', 'ACCESSIBILITY');

-- AlterTable
ALTER TABLE "TattooStudioAdditionalInformation" DROP COLUMN "kind",
ADD COLUMN     "kind" "TattooStudioInformationKind" NOT NULL;
