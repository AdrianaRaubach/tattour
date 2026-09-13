/*
  Warnings:

  - Added the required column `description` to the `TattooStudio` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TattooStudio" ADD COLUMN     "description" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "TattooStudioAdditionalInformation" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "tattooStudioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TattooStudioAdditionalInformation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "TattooStudioAdditionalInformation" ADD CONSTRAINT "TattooStudioAdditionalInformation_tattooStudioId_fkey" FOREIGN KEY ("tattooStudioId") REFERENCES "TattooStudio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
