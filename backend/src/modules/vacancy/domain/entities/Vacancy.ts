import { randomUUID } from "node:crypto";

export type VacancyProps = {
    id?: string;
    date: Date;
    startTime: string;
    endTime: string;
    percentageValue?: number | null;
    dailyRate?: number | null;
    tattooStudioId: string;
    infrastructureIds: string[];
    createdAt?: Date
    updatedAt?: Date;
}

export class Vacancy {
    public readonly id: string;
    public readonly date: Date;
    public readonly startTime: string;
    public readonly endTime: string;
    public readonly percentageValue: number | null;
    public readonly dailyRate: number | null;
    public readonly tattooStudioId: string;
    public readonly infrastructureIds: string[];
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    private constructor(props: Required<VacancyProps>) {
        this.id = props.id;
        this.date = props.date;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.percentageValue = props.percentageValue;
        this.dailyRate = props.dailyRate;
        this.infrastructureIds = props.infrastructureIds;
        this.tattooStudioId = props.tattooStudioId;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }

    public static create(props: VacancyProps): Vacancy {
        return new Vacancy({
            id: props.id ?? randomUUID(),
            date: props.date,
            startTime: props.startTime,
            endTime: props.endTime,
            percentageValue: props.percentageValue ?? null,
            dailyRate: props.dailyRate ?? null,
            tattooStudioId: props.tattooStudioId,
            infrastructureIds: props.infrastructureIds,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date()
        })
    }
}