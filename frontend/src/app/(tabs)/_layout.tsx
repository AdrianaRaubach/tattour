import { Tabs } from "expo-router";
import { BottomNavigation } from "react-native-paper";
import { FontAwesome6 } from "@expo/vector-icons";
import { View } from "react-native";
import { Header } from "@/components/Header";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";

export default function AppTabsLayout() {
    const theme = useTheme();
    const { session } = useAuth();
    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            <Header />
            <Tabs
                key={session?.activeProfile}
                tabBar={({ state, descriptors, navigation}) => (
                    <BottomNavigation.Bar
                        navigationState={state}
                        safeAreaInsets={{ bottom: 0 }}
                        onTabPress={({ route, preventDefault }) => {
                            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                            if (event.defaultPrevented) preventDefault();
                            else navigation.navigate(route.name, route.params);
                        }}
                        renderIcon={({ route, focused, color }) =>
                            descriptors[route.key].options.tabBarIcon?.({ focused, color, size: 24}) ?? null
                        }
                        getLabelText={ ({ route }) => descriptors[route.key].options.title ?? route.name }
                    />
        )}
                screenOptions= {{ headerShown: false }}
            >
                <Tabs.Screen name="home" options={{ title: "Início", tabBarIcon: ({ color, size }) => <FontAwesome6 name="house" color={color} size={size} /> }} />
                <Tabs.Screen name="explore" options={{ title: "Explorar", tabBarIcon: ({ color, size }) => <FontAwesome6 name="magnifying-glass" color={color} size={size} /> }} />
                <Tabs.Screen name="agenda" options={{ title: "Agenda", tabBarIcon: ({ color, size }) => <FontAwesome6 name="calendar-days" color={color} size={size} /> }} />
                <Tabs.Screen name="notifications" options={{ title: "Notificações", tabBarIcon: ({ color, size }) => <FontAwesome6 name="bell" color={color} size={size} /> }} />
                <Tabs.Screen name="profile" options={{ title: "Perfil", tabBarIcon: ({ color, size }) => <FontAwesome6 name="user" color={color} size={size} /> }} />
            </Tabs>
        </View>
    );
}