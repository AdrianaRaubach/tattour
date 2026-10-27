-- AlterTable
ALTER TABLE "TattooArtist" ADD COLUMN     "biography" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "portfolioDescription" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "TattooArtistProfilePhoto" (
    "tattooArtistId" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TattooArtistProfilePhoto_pkey" PRIMARY KEY ("tattooArtistId")
);

-- CreateTable
CREATE TABLE "PortfolioPhoto" (
    "id" TEXT NOT NULL,
    "tattooArtistId" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortfolioPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PortfolioPhoto_tattooArtistId_idx" ON "PortfolioPhoto"("tattooArtistId");

-- AddForeignKey
ALTER TABLE "TattooArtistProfilePhoto" ADD CONSTRAINT "TattooArtistProfilePhoto_tattooArtistId_fkey" FOREIGN KEY ("tattooArtistId") REFERENCES "TattooArtist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioPhoto" ADD CONSTRAINT "PortfolioPhoto_tattooArtistId_fkey" FOREIGN KEY ("tattooArtistId") REFERENCES "TattooArtist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
