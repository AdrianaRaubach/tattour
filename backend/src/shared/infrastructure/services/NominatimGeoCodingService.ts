import type { Coordinates, GeoCodingService, GeoCodingAddress } from "../../domain/services/GeocodingAddress.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "Tattour/1.0";

export class NominatimGeoCodingService implements GeoCodingService {
    async geocode(address: GeoCodingAddress): Promise<Coordinates | null> {
        return (
            await this.search(`${address.number} ${address.street}`, address) ??
            await this.search(address.street, address)
        );
    }

    private async search(street: string, address: GeoCodingAddress): Promise<Coordinates | null> {
        const params = new URLSearchParams({
            street,
            city: address.city,
            state: address.state,
            country: "Brasil",
            format: "json",
            limit: "1",
        });

        try {
            const response = await fetch(`${NOMINATIM_URL}?${params}`, {headers: {"User-Agent": USER_AGENT} });
            if(!response.ok) return null;

            const [result] = await response.json() as { lat: string; lon: string }[];
            return result ? { latitude: Number(result.lat), longitude: Number(result.lon) } : null;
        } catch (error) {
            return null;
        }
    }
}