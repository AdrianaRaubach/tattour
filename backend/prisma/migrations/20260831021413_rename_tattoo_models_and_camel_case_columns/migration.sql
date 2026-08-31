/*
  Warnings:

  - You are about to drop the column `zip_code` on the `Address` table. All the data in the column will be lost.
  - You are about to drop the `TatooArtist` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TatooStudio` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `zipCode` to the `Address` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "TatooArtist" DROP CONSTRAINT "TatooArtist_address_id_fkey";

-- DropForeignKey
ALTER TABLE "TatooArtist" DROP CONSTRAINT "TatooArtist_user_id_fkey";

-- DropForeignKey
ALTER TABLE "TatooStudio" DROP CONSTRAINT "TatooStudio_address_id_fkey";

-- DropForeignKey
ALTER TABLE "TatooStudio" DROP CONSTRAINT "TatooStudio_user_id_fkey";

-- AlterTable
ALTER TABLE "Address" DROP COLUMN "zip_code",
ADD COLUMN     "zipCode" TEXT NOT NULL,
ALTER COLUMN "complement" DROP NOT NULL;

-- DropTable
DROP TABLE "TatooArtist";

-- DropTable
DROP TABLE "TatooStudio";

-- CreateTable
CREATE TABLE "TattooArtist" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "addressId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TattooArtist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TattooStudio" (
    "id" TEXT NOT NULL,
    "tattoo_studio_name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "addressId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TattooStudio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TattooArtist_userId_key" ON "TattooArtist"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TattooArtist_addressId_key" ON "TattooArtist"("addressId");

-- CreateIndex
CREATE UNIQUE INDEX "TattooStudio_userId_key" ON "TattooStudio"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TattooStudio_addressId_key" ON "TattooStudio"("addressId");

-- AddForeignKey
ALTER TABLE "TattooArtist" ADD CONSTRAINT "TattooArtist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TattooArtist" ADD CONSTRAINT "TattooArtist_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TattooStudio" ADD CONSTRAINT "TattooStudio_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TattooStudio" ADD CONSTRAINT "TattooStudio_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "Address"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
