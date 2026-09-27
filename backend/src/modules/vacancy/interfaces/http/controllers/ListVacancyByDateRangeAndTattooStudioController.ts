import type { Request, Response } from "express";
import { ListVacancyByDateRangeAndTattooStudioUseCase } from "../../../application/use-cases/ListVacancyByDateRangeAndTattooStudioUseCase.js";

export class ListVacancyByDateRangeAndTattooStudioController { 
    constructor( private readonly listVacancyByDateRangeAndTattooStudioUseCase: ListVacancyByDateRangeAndTattooStudioUseCase) {}

    public handle = async (request: Request, response: Response): Promise<Response> => {
        try {
            const { tattooStudioId } = request.params;
            const { startDate, endDate } = request.query;

            if( typeof startDate !== "string" || typeof endDate !== "string") {
                return response.status(400).json({ message: "Informe os data início e data fim"});
            }

            const start = new Date(startDate);
            const end = new Date(endDate);
            if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
                return response.status(400).json({ messagem: "Informe datas válidas." })
            }
            if(start > end) {
                return response.status(400).json({ message: "A data de início deve ser anterior a data de fim."})
            }
            const listVacancies = await this.listVacancyByDateRangeAndTattooStudioUseCase.execute(
                tattooStudioId, startDate, endDate
            )
            return response.status(200).json(listVacancies)
        } catch (error) {
            return response.status(500).json({ message: "Ocorreu um erro inexperado no servidor, tente novamente mais tarde"})
        }
    }
}