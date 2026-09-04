/*
  Warnings:

  - You are about to drop the column `tattoo_studio_name` on the `TattooStudio` table. All the data in the column will be lost.
  - Added the required column `tattooStudioName` to the `TattooStudio` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "TattooStudio" DROP COLUMN "tattoo_studio_name",
ADD COLUMN     "tattooStudioName" TEXT NOT NULL;
