const API_URL = process.env.EXPO_PUBLIC_API_URL;

export class ApiError extends Error {
    constructor(public status: number, message: string, public code?: string) {
        super(message);
        this.name = "ApiError";
    }
}

type RequestOptions = {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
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
        throw new ApiError(response.status, dados?.message ?? `Erro ${response.status}`, dados?.code);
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

type StudioAddress = { city: string; state: string; neighborhood: string; street: string; number: string };

export type OpeningHour = {
    weekday: number;
    openTime: string;
    closeTime: string;
    dailyRate: number | null;
    percentageValue: number | null;
}

export type StudioInformationItem = { id: string; kind: string; description: string; active: boolean };

export type TattooStudioDetail = {
    id: string;
    tattooStudioName: string;
    cnpj: string;
    identityVerified: boolean;
    description: string;
    capacity: number;
    address: StudioAddress & { zipCode: string; complement?: string; latitude: number | null; longitude: number | null };
    additionalInformation: StudioInformationItem[];
    openingHours: OpeningHour[];
}

export type StudioSearchFilters = {
    startDate?: string;
    endDate?: string;
    city?: string;
    state?: string;
    percentageMin?: number;
    percentageMax?: number;
    dailyRateMin?: number;
    dailyRateMax?: number;
    structure?: string[];
    amenities?: string[];
    accessibility?: string[];
}

export type StudioSearchResult = {
    id: string;
    tattooStudioName: string;
    description: string;
    capacity: number;
    latitude: number | null;
    longitude: number | null;
    address: StudioAddress;
    minDailyRate: number | null;
    minPercentageValue: number | null;
    coverPhotoUrl: string | null;
    favorited: boolean;
    rating: ReviewSummary;
}

export type DayAvailability = {
    date: string;
    open: boolean;
    openTime: string | null;
    closeTime: string | null;
    dailyRate: number | null;
    percentageValue: number | null;
    remaining: number;
}

export type ChargeType = "DAILY_RATE" | "PERCENTAGE";
export type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "NO_SHOW";
export type BookingAction = "approve" | "reject" | "cancel" | "no-show";

export type Penalty = { percentage: number; amount: number | null };

export type Booking = {
    id: string;
    status: BookingStatus;
    chargeType: ChargeType;
    totalAmount: number | null;
    cancelledBy: ProfileRole | null;
    penaltyPercentage: number | null;
    penaltyAmount: number | null;
    penaltyPaidBy: ProfileRole | null;
    cancellationPreview: Penalty | null;
    days: { date: string; dailyRate: number | null; percentageValue: number | null }[];
    tattooArtist: { id: string; name: string };
    tattooStudio: { id: string; tattooStudioName: string; address: StudioAddress };
    createdAt: string;
}

export type ProfileRole = "TATTOO_ARTIST" | "TATTOO_STUDIO";

export type NotificationType =
    | "BOOKING_REQUESTED"
    | "BOOKING_APPROVED"
    | "BOOKING_REJECTED"
    | "BOOKING_CANCELLED"
    | "BOOKING_NO_SHOW"
    | "REVIEW_REQUESTED"
    | "NEW_MESSAGE";

export type ChatClosedReason = "FINISHED" | "REJECTED" | "CANCELLED" | "NO_SHOW";

export type ChatMessage = {
    id: string;
    bookingId: string;
    senderRole: ProfileRole;
    body: string;
    createdAt: string;
    readAt: string | null;
}

export type ChatState = {
    bookingId: string;
    viewerRole: ProfileRole;
    counterpartName: string;
    open: boolean;
    closedReason: ChatClosedReason | null;
}

export type ChatMessagesPage = {
    messages: ChatMessage[];
    hasMore: boolean;
    chat: ChatState;
}

export type BookingReview = {
    id: string;
    bookingId: string;
    authorRole: ProfileRole;
    rating: number;
    comment: string;
    createdAt: string;
}

export type AppNotification = {
    id: string;
    type: NotificationType;
    role: ProfileRole;
    read: boolean;
    createdAt: string;
    counterpartName: string;
    reviewed: boolean | null;
    lastMessage: ChatMessage | null;
    booking: Booking;
}

export type BookingDetails = Booking & {
    viewerRole: ProfileRole;
    counterpartName: string;
    myReview: BookingReview | null;
    counterpartReview: BookingReview | null;
    canReview: boolean;
    canDownloadContract: boolean;
}

export type IdentityAction = "TURN_HEAD" | "SMILE";

export type IdentityStatus = {
    verified: boolean;
    verifiedAt: string | null;
    attemptsRemaining: number;
}

export type IdentityChallenge = {
    challengeId: string;
    action: IdentityAction;
    expiresAt: string;
}

export type VerifyIdentityData = {
    challengeId: string;
    cpf: string;
    birthDate: string;
    frontal: PhotoUpload;
    action: PhotoUpload;
}

export type StudioPhoto = { id: string; url: string };

export type StudioEnvironment = {
    id: string;
    tattooStudioId: string;
    name: string;
    photos: StudioPhoto[];
}

export type ReviewSummary = { average: number | null; total: number };

export type ReceivedReview = {
    id: string;
    authorName: string;
    rating: number;
    comment: string;
    createdAt: string;
};

export type ReviewPage = ReviewSummary & {
    page: number;
    pageSize: number;
    totalPages: number;
    items: ReceivedReview[];
};

export type TattooArtistProfile = {
    id: string;
    name: string;
    biography: string;
    profilePhotoUrl: string | null;
    identityVerified: boolean;
}

export type TattooArtistPortfolio = {
    tattooArtistId: string;
    description: string;
    photos: StudioPhoto[];
}

export type PhotoUpload = { mimeType: string; base64: string };

export function photoUrl(path: string): string {
    return `${API_URL}${path}`;
}

export function apiUrl(path: string): string {
    return `${API_URL}${path}`;
}

export function websocketUrl(): string {
    return `${API_URL?.replace(/^http/, "ws")}/ws`;
}

function toQueryString(filters: Record<string, string | number | string[] | undefined>): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
        if (value == null) continue;
        for (const item of [value].flat()) params.append(key, String(item));
    }
    const query = params.toString();
    return query ? `?${query}` : "";
}

export const api = {
    registerTattooStudio: (data: { tattooStudioName: string; email: string; cnpj: string; password: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>("/tattoo-studio/register", { method: 'POST', body: data }),
    
    registerTattooArtist: (data: { name: string; email: string; cpf: string; password: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>("/tattoo-artist/register", { method: 'POST', body: data }),
    
    addTattooStudio: (token: string, userId: string, data: { tattooStudioName: string; cnpj: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>(`/users/${userId}/tattoo-studio`, { method: 'PUT', body: data, token }),
    
    addTattooArtist: (token: string, userId: string, data: { name: string; cpf: string; address: Address }) =>
        apiRequest<{ id: string; userId: string}>(`/users/${userId}/tattoo-artist`, { method: 'PUT', body: data, token }),

    login: (email: string, password: string) =>
        apiRequest<LoginResponse>("/login", { method: "POST", body: { email, password } }),

    updateTattooStudioInformation: (
        token: string,
        tattooStudioId: string,
        data: { description: string; capacity: number; additionalInformation: { kind: string; description: string }[] }
    ) => 
        apiRequest<void>(`/tattoo-studio/additional-information/${tattooStudioId}`, {
            method: "PUT",
            body: data,
            token,
    }),

    getTattooStudio: (token: string, tattooStudioId: string) =>
        apiRequest<TattooStudioDetail>(`/tattoo-studio/${tattooStudioId}`, { token }),

    updateOpeningHours: (token: string, tattooStudioId: string, openingHours: OpeningHour[]) =>
        apiRequest<OpeningHour[]>(`/tattoo-studio/${tattooStudioId}/opening-hours`, { method: "PUT", body: { openingHours }, token }),

    getTattooArtist: (token: string, tattooArtistId: string) =>
        apiRequest<{ id: string, name: string; cpf: string; address: Address }>(`/tattoo-artist/${tattooArtistId}`, { token }),

    updateTattooArtist: (token: string, tattooArtistId: string, data: { name: string; cpf: string; address: Address }) =>
        apiRequest<{ id: string }>(`/tattoo-artist/${tattooArtistId}`, { method: "PUT", body: data, token }),

    updateTattooStudio: (token: string, tattooStudioId: string, data: { tattooStudioName: string; cnpj: string; address: Address }) =>
        apiRequest<{ id: string }>(`/tattoo-studio/${tattooStudioId}`, { method: "PUT", body: data, token }),

    searchStudios: (token: string, filters: StudioSearchFilters = {}) =>
        apiRequest<StudioSearchResult[]>(`/tattoo-studio/search${toQueryString(filters)}`, { token }),

    getStudioAvailability: (token: string, tattooStudioId: string, from?: string, to?: string) =>
        apiRequest<DayAvailability[]>(`/tattoo-studio/${tattooStudioId}/availability${toQueryString({ from, to })}`, { token }),

    createBooking: (token: string, data: { tattooStudioId: string; chargeType: ChargeType; dates: string[] }) =>
        apiRequest<Booking>("/bookings", { method: "POST", body: data, token }),

    listTattooArtistBookings: (token: string) =>
        apiRequest<Booking[]>("/bookings/tattoo-artist", { token }),

    listTattooStudioBookings: (token: string) =>
        apiRequest<Booking[]>("/bookings/tattoo-studio", { token }),

    updateBookingStatus: (token: string, bookingId: string, action: BookingAction) =>
        apiRequest<Booking>(`/bookings/${bookingId}/${action}`, { method: "PATCH", token }),

    listStudioEnvironments: (token: string, tattooStudioId: string) =>
        apiRequest<StudioEnvironment[]>(`/tattoo-studio/${tattooStudioId}/environments`, { token }),

    createStudioEnvironment: (token: string, tattooStudioId: string, data: { name: string; photos: PhotoUpload[] }) =>
        apiRequest<StudioEnvironment>(`/tattoo-studio/${tattooStudioId}/environments`, { method: "POST", body: data, token }),

    addEnvironmentPhotos: (token: string, environmentId: string, photos: PhotoUpload[]) =>
        apiRequest<StudioEnvironment>(`/environments/${environmentId}/photos`, { method: "POST", body: { photos }, token }),

    deleteStudioEnvironment: (token: string, environmentId: string) =>
        apiRequest<void>(`/environments/${environmentId}`, { method: "DELETE", token }),

    deleteStudioPhoto: (token: string, photoId: string) =>
        apiRequest<void>(`/photos/${photoId}`, { method: "DELETE", token }),

    listFavoriteStudios: (token: string) =>
        apiRequest<StudioSearchResult[]>("/favorites", { token }),

    getIdentityStatus: (token: string) =>
        apiRequest<IdentityStatus>("/identity", { token }),

    createIdentityChallenge: (token: string) =>
        apiRequest<IdentityChallenge>("/identity/challenges", { method: "POST", token }),

    verifyIdentity: (token: string, data: VerifyIdentityData) =>
        apiRequest<{ verified: true; verifiedAt: string }>("/identity/verify", { method: "POST", body: data, token }),

    listNotifications: (token: string) =>
        apiRequest<AppNotification[]>("/notifications", { token }),

    markNotificationAsRead: (token: string, notificationId: string) =>
        apiRequest<void>(`/notifications/${notificationId}/read`, { method: "PATCH", token }),

    markAllNotificationsAsRead: (token: string) =>
        apiRequest<void>("/notifications/read-all", { method: "PATCH", token }),

    listChatMessages: (token: string, bookingId: string, before?: string) =>
        apiRequest<ChatMessagesPage>(`/bookings/${bookingId}/messages${toQueryString({ before })}`, { token }),

    sendChatMessage: (token: string, bookingId: string, body: string) =>
        apiRequest<ChatMessage>(`/bookings/${bookingId}/messages`, { method: "POST", body: { body }, token }),

    markChatAsRead: (token: string, bookingId: string) =>
        apiRequest<void>(`/bookings/${bookingId}/messages/read`, { method: "POST", token }),

    getBooking: (token: string, bookingId: string) =>
        apiRequest<BookingDetails>(`/bookings/${bookingId}`, { token }),

    createBookingReview: (token: string, bookingId: string, data: { rating: number; comment: string }) =>
        apiRequest<BookingReview>(`/bookings/${bookingId}/review`, { method: "POST", body: data, token }),

    setFavoriteStudio: (token: string, tattooStudioId: string, favorited: boolean) =>
        apiRequest<{ favorited: boolean }>(`/favorites/${tattooStudioId}`, { method: favorited ? "PUT" : "DELETE", token }),

    getTattooArtistProfile: (token: string, tattooArtistId: string) =>
        apiRequest<TattooArtistProfile>(`/tattoo-artist/${tattooArtistId}/profile`, { token }),

    listTattooArtistReviews: (token: string, tattooArtistId: string, page = 1) =>
        apiRequest<ReviewPage>(`/tattoo-artist/${tattooArtistId}/reviews${toQueryString({ page })}`, { token }),

    listTattooStudioReviews: (token: string, tattooStudioId: string, page = 1) =>
        apiRequest<ReviewPage>(`/tattoo-studio/${tattooStudioId}/reviews${toQueryString({ page })}`, { token }),

    updateTattooArtistBiography: (token: string, tattooArtistId: string, biography: string) =>
        apiRequest<TattooArtistProfile>(`/tattoo-artist/${tattooArtistId}/biography`, { method: "PUT", body: { biography }, token }),

    setTattooArtistProfilePhoto: (token: string, tattooArtistId: string, photo: PhotoUpload) =>
        apiRequest<TattooArtistProfile>(`/tattoo-artist/${tattooArtistId}/profile-photo`, { method: "PUT", body: photo, token }),

    deleteTattooArtistProfilePhoto: (token: string, tattooArtistId: string) =>
        apiRequest<void>(`/tattoo-artist/${tattooArtistId}/profile-photo`, { method: "DELETE", token }),

    getTattooArtistPortfolio: (token: string, tattooArtistId: string) =>
        apiRequest<TattooArtistPortfolio>(`/tattoo-artist/${tattooArtistId}/portfolio`, { token }),

    updateTattooArtistPortfolioDescription: (token: string, tattooArtistId: string, description: string) =>
        apiRequest<TattooArtistPortfolio>(`/tattoo-artist/${tattooArtistId}/portfolio`, { method: "PUT", body: { description }, token }),

    addPortfolioPhotos: (token: string, tattooArtistId: string, photos: PhotoUpload[]) =>
        apiRequest<TattooArtistPortfolio>(`/tattoo-artist/${tattooArtistId}/portfolio/photos`, { method: "POST", body: { photos }, token }),

    deletePortfolioPhoto: (token: string, photoId: string) =>
        apiRequest<void>(`/portfolio-photos/${photoId}`, { method: "DELETE", token }),
};