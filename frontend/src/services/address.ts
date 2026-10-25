export type AddressByCep = {
    state: string;
    city: string;
    neighborhood: string;
    street: string;
};

export type State = { uf: string; name: string };

let statesCache: State[] | null = null;

export async function fetchAddressByCep(cep: string, signal?: AbortSignal): Promise<AddressByCep | null> {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal });
    if (!response.ok) return null;

    const data = await response.json();
    if (data.erro) return null;

    return {
        state: data.uf ?? "",
        city: data.localidade ?? "",
        neighborhood: data.bairro ?? "",
        street: data.logradouro ?? "",
    };
}

export async function fetchStates(): Promise<State[]> {
    if (statesCache) return statesCache;

    const response = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome");
    if (!response.ok) throw new Error("Não foi possível carregar os estados");

    const data: { sigla: string; nome: string }[] = await response.json();
    statesCache = data.map((state) => ({ uf: state.sigla, name: state.nome }));
    return statesCache;
}
