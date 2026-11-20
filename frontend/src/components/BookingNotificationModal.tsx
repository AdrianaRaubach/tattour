import { useEffect, useState, type RefObject } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import { FontAwesome6 } from "@expo/vector-icons";
import { GlassModal } from "@/components/GlassModal";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { api, ApiError, type AppNotification, type BookingDetails, type BookingStatus } from "@/services/api";
import { downloadContract } from "@/services/contract";
import { penaltyText } from "@/components/BookingCard";
import { formatCurrency, formatDateBR } from "@/utils/format";
import { isIdentityRequired, promptIdentityVerification } from "@/utils/identity";

const STATUS_SUBTITLES: Record<BookingStatus, string> = {
    PENDING: "Está aguardando aprovação",
    APPROVED: "Agendamento aprovado",
    REJECTED: "Agendamento recusado",
    CANCELLED: "Agendamento cancelado",
    NO_SHOW: "Não comparecimento registrado",
};

const STATUS_VERBS: Record<BookingStatus, string> = {
    PENDING: "está aguardando aprovação",
    APPROVED: "foi aprovado",
    REJECTED: "foi recusado",
    CANCELLED: "foi cancelado",
    NO_SHOW: "foi encerrado por não comparecimento",
};

const CONFIRMATIONS: Record<"approve" | "reject", { title: string; message: string }> = {
    approve: { title: "Aprovar agendamento", message: "O tatuador será confirmado nesses dias." },
    reject: { title: "Recusar agendamento", message: "Os dias voltam a ficar disponíveis para outros tatuadores." },
};

const errorMessage = (error: unknown) => (error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");

function InfoPill({ label, icon }: { label: string; icon?: string }) {
    const theme = useTheme();
    return (
        <View style={[styles.pill, { borderColor: theme.backgroundElement }]}>
            <Text style={{ color: theme.textStrong, fontSize: 12, fontWeight: "600" }}>{label}</Text>
            {icon && <FontAwesome6 name={icon} size={13} color={theme.backgroundElement} />}
        </View>
    )
}

interface BookingNotificationModalProps {
    notification: AppNotification;
    blurTarget: RefObject<View | null>;
    onClose: () => void;
    onChanged: () => void;
}

export function BookingNotificationModal({ notification, blurTarget, onClose, onChanged }: BookingNotificationModalProps) {
    const theme = useTheme();
    const { session } = useAuth();
    const [detail, setDetail] = useState<BookingDetails | null>(null);
    const [busy, setBusy] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const booking = detail ?? notification.booking;
    const token = session?.token;

    useEffect(() => {
        if (!token) return;
        api.getBooking(token, notification.booking.id).then(setDetail).catch(() => setDetail(null));
    }, [token, notification.booking.id]);

    const isStudio = notification.role === "TATTOO_STUDIO";
    const dates = booking.days.map((day) => day.date).sort();
    const firstDate = dates[0];
    const lastDate = dates[dates.length - 1];
    const isDaily = booking.chargeType === "DAILY_RATE";
    const percentages = [...new Set(booking.days.map((day) => day.percentageValue))].join("% / ");
    const canDecide = isStudio && booking.status === "PENDING";
    const canDownload = detail ? detail.canDownloadContract : booking.status === "APPROVED";
    const penalty = penaltyText(booking, isStudio ? "tattoo-studio" : "tattoo-artist");

    function decide(action: "approve" | "reject") {
        const { title, message } = CONFIRMATIONS[action];
        Alert.alert(title, message, [
            { text: "Voltar", style: "cancel" },
            {
                text: "Confirmar",
                style: action === "approve" ? "default" : "destructive",
                onPress: async () => {
                    if (!token) return;
                    setBusy(true);
                    try {
                        await api.updateBookingStatus(token, booking.id, action);
                        onChanged();
                        onClose();
                    } catch (error) {
                        if (isIdentityRequired(error)) {
                            promptIdentityVerification("Para aprovar ou recusar reservas, verifique a sua identidade. Leva poucos minutos.");
                            return;
                        }
                        Alert.alert("Não foi possível atualizar", errorMessage(error));
                    } finally {
                        setBusy(false);
                    }
                },
            },
        ]);
    }

    async function handleDownload() {
        if (!token) return;
        setDownloading(true);
        try {
            await downloadContract(token, booking.id);
        } catch (error) {
            Alert.alert("Não foi possível baixar o contrato", errorMessage(error));
        } finally {
            setDownloading(false);
        }
    }

    return (
        <GlassModal title="Agendamento" blurTarget={blurTarget} onClose={onClose}>
            {isStudio ? (
                <View style={styles.headline}>
                    <Text style={[styles.name, { color: theme.textStrong }]}>{notification.counterpartName}</Text>
                    <Text style={[styles.subtitle, { color: theme.textStrong }]}>{STATUS_SUBTITLES[booking.status]}</Text>
                </View>
            ) : (
                <View style={styles.headline}>
                    <Text style={[styles.sentence, { color: theme.textStrong }]}>
                        {`Seu agendamento em ${notification.counterpartName} ${STATUS_VERBS[booking.status]}`}
                    </Text>
                </View>
            )}
            <View style={[styles.divider, { backgroundColor: theme.backgroundElement }]} />

            <Text style={[styles.label, { color: theme.backgroundElement }]}>Datas</Text>
            <View style={styles.row}>
                <View style={styles.flex}><InfoPill label={formatDateBR(firstDate)} icon="calendar-days" /></View>
                {lastDate !== firstDate && <View style={styles.flex}><InfoPill label={formatDateBR(lastDate)} icon="calendar-days" /></View>}
            </View>
            {dates.length > 2 && (
                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{`${dates.length} dias agendados`}</Text>
            )}

            <Text style={[styles.label, { color: theme.backgroundElement }]}>{isDaily ? "Diária" : "Comissão"}</Text>
            <View style={styles.row}>
                {isDaily ? (
                    <>
                        <View style={styles.flex}><InfoPill label={formatCurrency(booking.days[0]?.dailyRate ?? 0)} /></View>
                        {booking.days.length > 1 && booking.totalAmount != null && (
                            <View style={styles.flex}><InfoPill label={`Total ${formatCurrency(booking.totalAmount)}`} /></View>
                        )}
                    </>
                ) : (
                    <View style={styles.flex}><InfoPill label={`${percentages}%`} /></View>
                )}
            </View>

            {penalty && (
                <>
                    <Text style={[styles.label, { color: theme.backgroundElement }]}>Multa</Text>
                    <Text style={{ color: theme.textStrong, fontSize: 14 }}>{penalty}</Text>
                </>
            )}

            {canDecide && (
                <View style={[styles.row, styles.actions]}>
                    <Pressable
                        onPress={() => decide("reject")}
                        disabled={busy}
                        style={[styles.action, { backgroundColor: theme.statusColorCancelled, opacity: busy ? 0.6 : 1 }]}
                    >
                        <Text style={styles.actionText}>Recusar</Text>
                    </Pressable>
                    <Pressable
                        onPress={() => decide("approve")}
                        disabled={busy}
                        style={[styles.action, { backgroundColor: theme.backgroundElement, opacity: busy ? 0.6 : 1 }]}
                    >
                        <Text style={styles.actionText}>Aprovar</Text>
                    </Pressable>
                </View>
            )}

            {canDownload && (
                <Pressable
                    onPress={handleDownload}
                    disabled={downloading}
                    style={[styles.action, styles.download, { backgroundColor: theme.backgroundElement, opacity: downloading ? 0.7 : 1 }]}
                >
                    {downloading ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <>
                            <Text style={styles.actionText}>Baixar contrato</Text>
                            <FontAwesome6 name="file-pdf" size={15} color="#ffffff" />
                        </>
                    )}
                </Pressable>
            )}
        </GlassModal>
    )
}

const styles = StyleSheet.create({
    headline: { alignItems: "center", gap: 2, paddingVertical: 6 },
    name: { fontSize: 22, fontWeight: "500", textAlign: "center" },
    subtitle: { fontSize: 11, fontWeight: "600", textAlign: "center" },
    sentence: { fontSize: 17, fontWeight: "500", textAlign: "center", lineHeight: 24 },
    divider: { height: 1, marginVertical: 6 },
    label: { fontSize: 16, fontWeight: "700", marginTop: 4 },
    row: { flexDirection: "row", gap: 10 },
    flex: { flex: 1 },
    pill: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderRadius: 20, paddingVertical: 9, paddingHorizontal: 16, gap: 8 },
    actions: { marginTop: 18 },
    action: { flex: 1, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", paddingVertical: 12, borderRadius: 12 },
    actionText: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
    download: { flex: 0, marginTop: 18, alignSelf: "stretch" },
})
