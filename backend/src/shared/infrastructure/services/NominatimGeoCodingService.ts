import type { Coordinates, GeoCodingService, GeoCodingAddress } from "../../domain/services/GeocodingAddress.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "Tattour/1.0";
const REQUEST_INTERVAL_MS = 1100;
const RETRY_DELAY_MS = 2500;
const POSTAL_CODE_PATTERN = /\b\d{5}-\d{3}\b/;

type NominatimResult = { lat: string; lon: string; display_name: string };

type Attempt = { street?: string; withPostalCode: boolean };

export class NominatimGeoCodingService implements GeoCodingService {
    async geocode(address: GeoCodingAddress): Promise<Coordinates | null> {
        const withNumber = `${address.number} ${address.street}`;
        const attempts: Attempt[] = [
            { street: withNumber, withPostalCode: true },
            { street: address.street, withPostalCode: true },
            { street: withNumber, withPostalCode: false },
            { street: address.street, withPostalCode: false },
            { withPostalCode: true },
        ];

        let fallback: NominatimResult | undefined;

        for (const [index, attempt] of attempts.entries()) {
            if (index > 0) await this.sleep(REQUEST_INTERVAL_MS);

            const results = (await this.search(attempt, address))
                .filter((result) => this.compatibleZipCode(result, address.zipCode));
            if (results.length === 0) continue;

            const match = attempt.withPostalCode
                ? results.find((result) => result.display_name.includes(this.formatZipCode(address.zipCode))) ?? results[0]
                : results.find((result) => this.sameNeighborhood(result, address.neighborhood));
            if (match) return this.toCoordinates(match);

            fallback ??= results[0];
        }

        return fallback ? this.toCoordinates(fallback) : null;
    }

    private async search({ street, withPostalCode }: Attempt, address: GeoCodingAddress, retry = true): Promise<NominatimResult[]> {
        const params = new URLSearchParams({
            city: address.city,
            state: address.state,
            country: "Brasil",
            format: "json",
            limit: "10",
        });
        if (street) params.set("street", street);
        if (withPostalCode) params.set("postalcode", this.formatZipCode(address.zipCode));

        try {
            const response = await fetch(`${NOMINATIM_URL}?${params}`, {headers: {"User-Agent": USER_AGENT} });

            if (response.status === 429 || response.status >= 500) {
                if (!retry) return [];
                await this.sleep(RETRY_DELAY_MS);
                return this.search({ street, withPostalCode }, address, false);
            }
            if(!response.ok) return [];

            return await response.json() as NominatimResult[];
        } catch (error) {
            return [];
        }
    }

    private compatibleZipCode(result: NominatimResult, zipCode: string): boolean {
        const wanted = zipCode.replace(/\D/g, "");
        const found = result.display_name.match(POSTAL_CODE_PATTERN)?.[0].replace(/\D/g, "");
        if (wanted.length !== 8 || !found) return true;
        return found.slice(0, 5) === wanted.slice(0, 5);
    }

    private sameNeighborhood(result: NominatimResult, neighborhood: string): boolean {
        const wanted = this.normalize(neighborhood);
        return wanted !== "" && this.normalize(result.display_name).includes(wanted);
    }

    private normalize(value: string): string {
        return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    }

    private formatZipCode(zipCode: string): string {
        const digits = zipCode.replace(/\D/g, "");
        return digits.length === 8 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    }

    private sleep(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    private toCoordinates(result: NominatimResult): Coordinates {
        return { latitude: Number(result.lat), longitude: Number(result.lon) };
    }
}
