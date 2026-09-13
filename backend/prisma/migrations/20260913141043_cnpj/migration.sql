/*
  Warnings:

  - You are about to drop the column `cpfOrCnpj` on the `TattooStudio` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[cnpj]` on the table `TattooStudio` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cnpj` to the `TattooStudio` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "TattooStudio_cpfOrCnpj_key";

-- AlterTable
ALTER TABLE "TattooStudio" DROP COLUMN "cpfOrCnpj",
ADD COLUMN     "cnpj" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "TattooStudio_cnpj_key" ON "TattooStudio"("cnpj");
