export type GeoCodingAddress = {
    street: string;
    number: string;
    neighborhood: string;
    zipCode: string;
    city: string;
    state: string;
}

export type Coordinates = { latitude: number; longitude: number };

export interface GeoCodingService {
    geocode(address: GeoCodingAddress): Promise<Coordinates | null>;
}