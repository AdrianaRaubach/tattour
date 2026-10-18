import { Pressable, Text, StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/use-theme";

interface VacancyItemListProps {
    label: string;
    date: string;
    status: string;
    onPress: () => void;
}

export function VacancyItemList({ label, date, status, onPress }: VacancyItemListProps) {
    const theme = useTheme();
    const statusColor = status === 'pending' ? theme.statusColorPending
        : status === 'avaiable' ? theme.statusColorAvaiable
        : status === 'approved' ? theme.statusColorApproved
        : status === 'cancelled' ? theme.statusColorCancelled
        : ''

    return (
        <Pressable
            onPress={onPress}
            style={[styles.card, { borderColor:theme.textSecondary, shadowColor: theme.backgroundElement }]}
        >
            <View>
                <Text style={[{ color: theme.text, fontWeight:"500", fontSize: 16 }]}>{label}</Text>
                <Text style={[{ color: theme.text}]}>{date}</Text>
            </View>
            <Text style={{ color: '#ffffff', backgroundColor: statusColor, borderRadius: 8, width: 200, height: 25, alignContent: "center", textAlign: "center" }}>{status}</Text>
        </Pressable>

    );
}

const styles = StyleSheet.create({
    card: { 
        alignContent: "center", 
        boxShadow: "#f2f2f2", 
        borderBottomWidth: 1, 
        paddingBottom:5,
        flexDirection: "row",
        justifyContent: "space-between"

    },
});