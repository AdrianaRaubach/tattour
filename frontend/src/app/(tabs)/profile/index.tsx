import React from 'react';
import { View, StyleSheet } from "react-native";
import { Button } from '@/components/Button';
import { router } from "expo-router";
import { useAuth } from '@/hooks/use-auth';
import MenuComponent  from '@/components/MenuComponent'
import { useTheme } from "@/hooks/use-theme";

export default function LoginScreen() {
  const theme = useTheme();
  return (
    <View style={[styles.container,{ backgroundColor: theme.background}]}>
      <MenuComponent/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "flex-end", gap: 12 },
})