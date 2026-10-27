import React from 'react';
import { ScrollView, View, StyleSheet } from "react-native";
import { Text } from "@/components/AppText";
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from '@expo/vector-icons';
import { Button } from '@/components/Button';

export default function VerifyScreen() {
  const theme = useTheme();
  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
      <View style={[{alignItems:"center", gap: 15}]}>
        <Text style={[{ color: theme.text, fontSize: 25, textAlign:"center" }]}>Verificação de identidade</Text>
        <Text style={[{ color: theme.text, maxWidth:300, fontSize: 15, textAlign:"center" }]}>DESBLOQUEIE AS RESERVAS FAZENDO A VERIFICAÇÃO DE IDENTIDADE</Text>
      </View>
      <View style={[{padding: 50, alignItems:"center" }]}>
          <FontAwesome6 name='camera' size={100} color={theme.backgroundElement} />
      </View>
      <Button label='Iniciar verificação' onPress={() => console.log('verificar')}/>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 25, justifyContent:'space-between'},
}) 