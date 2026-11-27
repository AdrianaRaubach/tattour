import * as React from 'react';
import { View } from 'react-native';
import { Menu } from 'react-native-paper';
import { useAuth } from '@/hooks/use-auth';
import { useIdentity } from '@/hooks/use-identity';
import { router } from 'expo-router';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useTheme } from "@/hooks/use-theme";

export default function MenuComponent() {
  const { session, logout, switchProfile } = useAuth();
  const { verified } = useIdentity();
  const theme = useTheme();

  const renderIcon = (name: React.ComponentProps<typeof FontAwesome6>['name']) =>
    ({ size }: { size: number }) => (
      <FontAwesome6 name={name} size={size} color={theme.textSecondary} />
    );

  const itemStyle = { borderColor: theme.textSecondary, borderBottomWidth: 1, width: "100%", maxWidth: "100%" } as const;
  const itemContentStyle = { maxWidth: "100%" } as const;
  const itemTitleStyle = { fontSize: 16, color: theme.textSecondary };

  async function handleSwitchProfile() {
    const target = session?.activeProfile === "tattooStudio" ? "tattooArtist" : "tattooStudio";

    if (await switchProfile(target)) {
      router.replace("/home");
      return;
    }
    router.push(target === "tattooArtist" ? "/profile/add-tattoo-artist" : "/profile/add-tattoo-studio", { withAnchor: true });
  }

  const isStudio = session?.activeProfile === "tattooStudio";

  return (
    <View>
      {!isStudio && (
        <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("circle-user")} onPress={() => router.push("/profile/my-profile", { withAnchor: true })} title="Editar portfólio" />
      )}
      <Menu.Item
        style={itemStyle}
        contentStyle={itemContentStyle}
        titleStyle={itemTitleStyle}
        leadingIcon={renderIcon(isStudio ? "shop" : "user")}
        onPress={() => router.push(isStudio ? "/profile/add-tattoo-studio" : "/profile/add-tattoo-artist", { withAnchor: true })}
        title={isStudio ? "Dados estúdio" : "Dados pessoais"}
      />
      <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("id-card")} onPress={() => router.push("/verify")} title={verified ? "Identidade verificada" : "Verificação de identidade"} trailingIcon={verified ? ({ size }: { size: number }) => <FontAwesome6 name="circle-check" size={size} color={theme.statusColorApproved} solid /> : undefined} />
      {/* <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("credit-card")} onPress={() => {}} title="Pagamento" /> */}
      {/* <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("sliders")} onPress={() => {}} title="Preferências" /> */}
      <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("star")} onPress={() => router.push("/profile/reviews", { withAnchor: true })} title="Avaliações" />
      {/* <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("clock-rotate-left")} onPress={() => {}} title="Histórico" /> */}
      {/* <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("lock")} onPress={() => {}} title="Segurança" /> */}
      <Menu.Item style={itemStyle} contentStyle={itemContentStyle} titleStyle={itemTitleStyle} leadingIcon={renderIcon("right-left")} onPress={handleSwitchProfile} title="Trocar de perfil" />
      <Menu.Item
        style={itemStyle}
        contentStyle={itemContentStyle}
        titleStyle={itemTitleStyle}
        leadingIcon={renderIcon("arrow-right-from-bracket")}
        onPress={async () => {
          await logout();
          router.replace("/auth/login");
        }}
        title="Sair"
      />
    </View>
  );
}
