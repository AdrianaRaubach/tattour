import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { Header } from "@/components/Header";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { RealtimeProvider } from "@/hooks/use-realtime";
import { NotificationsProvider, useNotifications } from "@/hooks/use-notifications";

function AppTabs() {
    const theme = useTheme();
    const { session } = useAuth();
    const { unreadCount } = useNotifications();
    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            <Header />
            <Tabs
                key={session?.activeProfile}
                tabBar={({ state, descriptors, navigation}) => (
                    <View style={{ flexDirection: "row", height: 80, backgroundColor: theme.background, borderTopWidth: 1, borderTopColor: theme.tabBorder }}>
                        {state.routes.map((route, index) => {
                            const focused = state.index === index;
                            const { options } = descriptors[route.key];
                            const onPress = () => {
                                const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                                if (!event.defaultPrevented) navigation.navigate(route.name, route.params);
                            };

                            return (
                                <Pressable
                                    key={route.key}
                                    onPress={onPress}
                                    accessibilityRole="tab"
                                    accessibilityState={{ selected: focused }}
                                    accessibilityLabel={options.title ?? route.name}
                                    style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                                >
                                    <View>
                                        {options.tabBarIcon?.({ focused, color: focused ? theme.backgroundElement : theme.tabIcon, size: 30 })}
                                        {route.name === "notifications" && unreadCount > 0 && (
                                            <View style={{ position: "absolute", top: 1, right: 0, width: 11, height: 11, borderRadius: 6, backgroundColor: theme.statusColorCancelled, borderWidth: 1.5, borderColor: theme.background }} />
                                        )}
                                    </View>
                                </Pressable>
                            );
                        })}
                    </View>
        )}
                screenOptions={{ headerShown: false, popToTopOnBlur: true }}
            >
                <Tabs.Screen name="home" options={{ title: "Início", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="explore" options={{ title: "Explorar", tabBarIcon: ({ color, size }) => <Ionicons name="search-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="agenda" options={{ title: "Agenda", tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="notifications" options={{ title: "Notificações", tabBarIcon: ({ color, size }) => <Ionicons name="notifications-outline" color={color} size={size} /> }} />
                <Tabs.Screen name="profile" options={{ title: "Perfil", tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} /> }} />
            </Tabs>
        </View>
    );
}

export default function AppTabsLayout() {
    return (
        <RealtimeProvider>
            <NotificationsProvider>
                <AppTabs />
            </NotificationsProvider>
        </RealtimeProvider>
    );
}
