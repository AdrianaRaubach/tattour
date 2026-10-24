-- CreateTable
CREATE TABLE "StudioEnvironment" (
    "id" TEXT NOT NULL,
    "tattooStudioId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudioEnvironment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioPhoto" (
    "id" TEXT NOT NULL,
    "environmentId" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudioPhoto_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "StudioEnvironment" ADD CONSTRAINT "StudioEnvironment_tattooStudioId_fkey" FOREIGN KEY ("tattooStudioId") REFERENCES "TattooStudio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioPhoto" ADD CONSTRAINT "StudioPhoto_environmentId_fkey" FOREIGN KEY ("environmentId") REFERENCES "StudioEnvironment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

