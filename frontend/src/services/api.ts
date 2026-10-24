const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = "ApiError";
    }
}

type RequestOptions = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    body?: unknown;
    token?: string | null;
}

async function apiRequest<T>(path: string, { method = "GET", body, token }: RequestOptions = {}): Promise<T> {
    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            method,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}`}:{})
            },
            body: body === undefined ? undefined : JSON.stringify(body),

        });
    } catch (error) {
        console.log("ERRO NO FETCH:", error);

        throw new ApiError(0, `Não foi possível conectar em ${API_URL}`)
    }

    if (response.status === 204) return undefined as T;

    const dados = await response.json().catch(() => null);

    console.log("teste", dados)

    if (!response.ok) {
        console.log("ERRO API:", response.status, dados);
        throw new ApiError(response.status, dados?.message ?? `Erro ${response.status}`);
    }

    return dados as T;
    
}

type Address = {
    zipCode: string;
    state: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    complement?: string;
}

type LoginResponse = { 
    token: string; 
    user: { id: string; email: string };
    tattooStudioId: string | null;
    tattooArtistId: string | null;
};

type VacancyPayload = {
    dateMode: "ALL_DAYS" | "BUSINESS_DAYS" | "SPECIFIC_DATES";
    startDate?: string;
    endDate?: string;
    dates?: string[];
    startTime: string;
    endTime: string;
    quantityPerDate: number;
    dailyRate?: number;
    percentageValue?: number;
    infrastructureIds: string[];
}

type VacancyListItem = {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    percentageValue: number | null;
    dailyRate: number | null;
    infrastructureIds: string[];
}

export type VacancyWithStudio = VacancyListItem & {
    tattooStudio: {
        id: string;
        tattooStudioName: string;
        address: { city: string; state: string; neighborhood: string; street: string; number: string };
    };
}

type VacancyFilters = {
    startDate?: string;
    endDate?: string;
    city?: string;
    state?: string;
}

export type StudioOnMap = {
    id: string;
    tattooStudioName: string;
    latitude: number;
    longitude: number;
    address: { city: string; state: string; neighborhood: string; street: string; number: string };
    vacanciesCount: number;
}

function toQueryString(filters: VacancyFilters): string {
    const query = new URLSearchParams(
        Object.entries(filters).filter(([, value]) => value != null) as [string, string][]
    ).toString();
    return query ? `?${query}` : "";
}

export const api = {
    registerTattooStudio: (data: { tattooStudioName: string; email: string; cnpj: string; password: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>("/tattoo-studio/register", { method: 'POST', body: data }),
    
    registerTattooArtist: (data: { name: string; email: string; cpf: string; password: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>("/tattoo-artist/register", { method: 'POST', body: data }),
    
    addTattooStudio: (token: string, userId: string, data: { tattooStudioName: string; email: string; cnpj: string; password: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>(`/users/${userId}/tattoo-studio`, { method: 'PUT', body: data, token }),
    
    addTattooArtist: (token: string, userId: string, data: { name: string; email: string; cpf: string; password: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>(`/users/${userId}/tattoo-artist`, { method: 'PUT', body: data, token }),

    login: (email: string, password: string) =>
        apiRequest<LoginResponse>("/login", { method: "POST", body: { email, password } }),

    createVacancy: (token: string, tattooStudioId: string, data: VacancyPayload) => 
            apiRequest(`/vacancies/${tattooStudioId}/create-vacancies`, { method: "POST", body: data, token }),

    updateTattooStudioInformation: (
        token: string,
        tattooStudioId: string,
        data: { description: string; additionalInformation: { kind: string; description: string }[] }
    ) => 
        apiRequest<void>(`/tattoo-studio/additional-information/${tattooStudioId}`, {
            method: "PUT",
            body: data,
            token,
    }),

    getTattooStudio: (token: string, tattooStudioId: string) =>
        apiRequest<{
            description: string;
            additionalInformation: { id: string, kind: string; description: string; active: boolean }[];
        }>(`/tattoo-studio/${tattooStudioId}`, { token }),

    listVacanciesByStudio: (token: string, tattooStudioId: string) => 
        apiRequest<VacancyListItem[]>(`/vacancies/${tattooStudioId}/vacancies`, { token }),
    
    getTattooArtist: (token: string, tattooArtistId: string) => 
        apiRequest<{ id: string, name: string; address: Address }>(`/tattoo-artist/${tattooArtistId}`, { token }),

    listVacancies: (token: string, filters: VacancyFilters = {}) =>
        apiRequest<VacancyWithStudio[]>(`/vacancies/list${toQueryString(filters)}`, { token }),

    listStudiosOnMap: (token: string, filters: VacancyFilters = {}) =>
        apiRequest<StudioOnMap[]>(`/vacancies/map${toQueryString(filters)}`, { token }),
};