-- CreateTable
CREATE TABLE "Vacancy" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "percentageValue" DECIMAL(5,2),
    "dailyRate" DECIMAL(5,2),
    "tattooStudioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vacancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_VacancyInfrastructure" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_VacancyInfrastructure_AB_unique" ON "_VacancyInfrastructure"("A", "B");

-- CreateIndex
CREATE INDEX "_VacancyInfrastructure_B_index" ON "_VacancyInfrastructure"("B");

-- AddForeignKey
ALTER TABLE "Vacancy" ADD CONSTRAINT "Vacancy_tattooStudioId_fkey" FOREIGN KEY ("tattooStudioId") REFERENCES "TattooStudio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VacancyInfrastructure" ADD CONSTRAINT "_VacancyInfrastructure_A_fkey" FOREIGN KEY ("A") REFERENCES "TattooStudioAdditionalInformation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_VacancyInfrastructure" ADD CONSTRAINT "_VacancyInfrastructure_B_fkey" FOREIGN KEY ("B") REFERENCES "Vacancy"("id") ON DELETE CASCADE ON UPDATE CASCADE;
