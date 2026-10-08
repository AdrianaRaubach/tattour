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
        throw new ApiError(0, `Não foi possível conectar em ${API_URL}`)
    }

    if (response.status === 204) return undefined as T;

    const dados = await response.json().catch(() => null);

    if (!response.ok) {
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
};