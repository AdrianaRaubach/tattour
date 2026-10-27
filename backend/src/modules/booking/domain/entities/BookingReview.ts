export type ProfileRole = "TATTOO_ARTIST" | "TATTOO_STUDIO";

export type BookingReview = {
    id: string;
    bookingId: string;
    authorRole: ProfileRole;
    rating: number;
    comment: string;
    createdAt: Date;
};

export type NewBookingReview = {
    bookingId: string;
    authorRole: ProfileRole;
    rating: number;
    comment: string;
};
