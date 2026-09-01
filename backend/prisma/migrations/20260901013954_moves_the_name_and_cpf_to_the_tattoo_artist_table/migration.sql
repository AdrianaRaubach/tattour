/*
  Warnings:

  - You are about to drop the column `cpf` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cpf]` on the table `TattooArtist` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[cpfOrCnpj]` on the table `TattooStudio` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cpf` to the `TattooArtist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `TattooArtist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cpfOrCnpj` to the `TattooStudio` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "User_cpf_key";

-- AlterTable
ALTER TABLE "TattooArtist" ADD COLUMN     "cpf" TEXT NOT NULL,
ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "TattooStudio" ADD COLUMN     "cpfOrCnpj" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "cpf",
DROP COLUMN "name";

-- CreateIndex
CREATE UNIQUE INDEX "TattooArtist_cpf_key" ON "TattooArtist"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "TattooStudio_cpfOrCnpj_key" ON "TattooStudio"("cpfOrCnpj");
