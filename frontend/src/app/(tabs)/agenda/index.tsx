import React from 'react';
import { View, StyleSheet } from "react-native";
import { Button } from '@/components/Button';
import { router } from "expo-router";


export default function LoginScreen() {
  return (
    <View style={styles.container}>

      <Button label='Gerenciar vagas' onPress={()=> router.push("/agenda/vacancy-manager")}></Button>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
})