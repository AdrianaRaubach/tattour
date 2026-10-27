import { useEffect, useState, type RefObject } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { Text, TextInput } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { GlassModal } from "@/components/GlassModal";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { api, ApiError, type AppNotification, type BookingDetails, type BookingReview } from "@/services/api";

const MAX_COMMENT_LENGTH = 1000;

const errorMessage = (error: unknown) => (error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");

function Stars({ rating, size, onChange }: { rating: number; size: number; onChange?: (rating: number) => void }) {
    const theme = useTheme();
    return (
        <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((value) => (
                <Pressable key={value} disabled={!onChange} onPress={() => onChange?.(value)} hitSlop={4} accessibilityLabel={`${value} estrelas`}>
                    <FontAwesome6 name="star" size={size} color={value <= rating ? theme.statusColorPending : "#D9DBE0"} solid />
                </Pressable>
            ))}
        </View>
    )
}

interface ReviewNotificationModalProps {
    notification: AppNotification;
    blurTarget: RefObject<View | null>;
    onClose: () => void;
    onChanged: () => void;
}

export function ReviewNotificationModal({ notification, blurTarget, onClose, onChanged }: ReviewNotificationModalProps) {
    const theme = useTheme();
    const { session } = useAuth();
    const token = session?.token;
    const [detail, setDetail] = useState<BookingDetails | null>(null);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!token) return;
        api.getBooking(token, notification.booking.id).then(setDetail).catch(() => setDetail(null));
    }, [token, notification.booking.id]);

    const myReview: BookingReview | null = detail?.myReview ?? null;
    const reviewed = myReview != null || notification.reviewed === true;
    const isStudio = notification.role === "TATTOO_STUDIO";
    const stay = isStudio ? `de ${notification.counterpartName}` : `em ${notification.counterpartName}`;

    async function save() {
        if (!token) return;
        if (rating < 1) {
            setError("Escolha de 1 a 5 estrelas");
            return;
        }
        setSaving(true);
        setError(null);
        try {
            await api.createBookingReview(token, notification.booking.id, { rating, comment: comment.trim() });
            onChanged();
            onClose();
        } catch (saveError) {
            if (saveError instanceof ApiError && saveError.status === 409) {
                onChanged();
                Alert.alert("Avaliação", saveError.message);
                onClose();
                return;
            }
            setError(errorMessage(saveError));
        } finally {
            setSaving(false);
        }
    }

    return (
        <GlassModal title="Avaliação" blurTarget={blurTarget} onClose={onClose}>
            <View style={styles.headline}>
                <Text style={[styles.name, { color: theme.textStrong }]}>{notification.counterpartName}</Text>
                <Text style={[styles.subtitle, { color: theme.textStrong }]}>
                    {reviewed ? "Você já enviou a sua avaliação" : "Está aguardando avaliação"}
                </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.backgroundElement }]} />

            {reviewed ? (
                <>
                    <Stars rating={myReview?.rating ?? 0} size={28} />
                    {myReview && myReview.comment !== "" && (
                        <Text style={{ color: theme.text, lineHeight: 20 }}>{myReview.comment}</Text>
                    )}
                    {detail?.counterpartReview && (
                        <View style={[styles.received, { borderColor: theme.backgroundSelected }]}>
                            <Text style={[styles.label, { color: theme.backgroundElement }]}>{`Avaliação de ${notification.counterpartName}`}</Text>
                            <Stars rating={detail.counterpartReview.rating} size={22} />
                            {detail.counterpartReview.comment !== "" && (
                                <Text style={{ color: theme.text, lineHeight: 20 }}>{detail.counterpartReview.comment}</Text>
                            )}
                        </View>
                    )}
                </>
            ) : (
                <>
                    <Stars rating={rating} size={34} onChange={setRating} />
                    <Text style={[styles.label, { color: theme.backgroundElement }]}>{`Conte-nos sobre a estadia ${stay}`}</Text>
                    <TextInput
                        value={comment}
                        onChangeText={setComment}
                        multiline
                        maxLength={MAX_COMMENT_LENGTH}
                        placeholder="Tudo correu bem..."
                        placeholderTextColor={theme.placeholder}
                        style={[styles.input, { backgroundColor: theme.backgroundInput, color: theme.textInput }]}
                    />
                    {error && <Text style={{ color: "red", textAlign: "center" }}>{error}</Text>}
                    <Button label={saving ? "Salvando..." : "Salvar"} onPress={save} disabled={saving} />
                </>
            )}
        </GlassModal>
    )
}

const styles = StyleSheet.create({
    headline: { alignItems: "center", gap: 2, paddingVertical: 6 },
    name: { fontSize: 22, fontWeight: "500", textAlign: "center" },
    subtitle: { fontSize: 11, fontWeight: "600", textAlign: "center" },
    divider: { height: 1, marginVertical: 6 },
    stars: { flexDirection: "row", justifyContent: "center", gap: 10, marginVertical: 6 },
    label: { fontSize: 16, fontWeight: "700" },
    input: { minHeight: 160, borderWidth: 2, borderColor: "#A4ABB8", borderRadius: 15, padding: 15, textAlignVertical: "top" },
    received: { borderTopWidth: 1, paddingTop: 12, marginTop: 8, gap: 6 },
})
