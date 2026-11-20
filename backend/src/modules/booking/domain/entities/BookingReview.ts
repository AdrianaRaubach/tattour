export type ProfileRole = "TATTOO_ARTIST" | "TATTOO_STUDIO";

export type BookingReview = {
    id: string;
    bookingId: string;
    authorRole: ProfileRole;
    rating: number;
    comment: string;
    createdAt: Date;
};

export type ReceivedReview = {
    id: string;
    authorName: string;
    rating: number;
    comment: string;
    createdAt: Date;
};

export type ReviewTarget = {
    kind: "tattoo-artist" | "tattoo-studio";
    id: string;
};

export type ReviewSummary = {
    average: number | null;
    total: number;
};

export type NewBookingReview = {
    bookingId: string;
    authorRole: ProfileRole;
    rating: number;
    comment: string;
};
