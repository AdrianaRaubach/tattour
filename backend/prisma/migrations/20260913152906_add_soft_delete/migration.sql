-- AlterTable
ALTER TABLE "TattooArtist" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "TattooStudio" ADD COLUMN     "deletedAt" TIMESTAMP(3);
