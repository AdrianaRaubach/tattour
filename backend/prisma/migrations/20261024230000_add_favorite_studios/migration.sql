-- CreateTable
CREATE TABLE "FavoriteStudio" (
    "tattooArtistId" TEXT NOT NULL,
    "tattooStudioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoriteStudio_pkey" PRIMARY KEY ("tattooArtistId","tattooStudioId")
);

-- AddForeignKey
ALTER TABLE "FavoriteStudio" ADD CONSTRAINT "FavoriteStudio_tattooArtistId_fkey" FOREIGN KEY ("tattooArtistId") REFERENCES "TattooArtist"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FavoriteStudio" ADD CONSTRAINT "FavoriteStudio_tattooStudioId_fkey" FOREIGN KEY ("tattooStudioId") REFERENCES "TattooStudio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

