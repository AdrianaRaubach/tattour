import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Text, TextInput } from "react-native";
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { FontAwesome6 } from '@expo/vector-icons';
import { ItemsCard } from '@/components/ItemsCard';
import { Button } from '@/components/Button';

export default function VerifyScreen() {
  const theme = useTheme();
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedAccessibility, setSelectedAccessibility] = useState<string[]>([]);
  const [description, setDescription] = useState<string>()

  const STANDARD_FACILITIES = ["Maca", "Apoio de braço", "Carrinho auxiliar"]
  const AMENITIES = ["Televisão", "Sala de espera"]
  const ACCESSIBILITY = ["Banheiro adaptado", "Rampas de acesso"]

  function toggleFacilities(item:string) {
    setSelectedFacilities((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  }
  function toggleAmenities(item:string) {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  }
  function toggleAccessibility(item:string) {
    setSelectedAccessibility((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  }
  return (
    <ScrollView contentContainerStyle={[styles.container, {backgroundColor: theme.background}]}>
      <View style={[{backgroundColor: theme.background, borderRadius: 18, borderColor: theme.backgroundElement, borderWidth: 1, shadowColor: theme.backgroundElement, shadowOpacity: 0.5, gap: 15, padding:10 }]}>
        <ItemsCard 
          title='Estrutura padrão' 
          items={STANDARD_FACILITIES}
          selectedItems={selectedFacilities}
          onToggleItem={toggleFacilities}
        />
        <ItemsCard 
          title='Comodidades' 
          items={AMENITIES}
          selectedItems={selectedAmenities}
          onToggleItem={toggleAmenities}
        />
        <ItemsCard 
          title='Acessibilidade' 
          items={ACCESSIBILITY}
          selectedItems={selectedAccessibility}
          onToggleItem={toggleAccessibility}
        />
        <Text>Fale um pouco do seu estúdio</Text>
        <TextInput
          multiline
          numberOfLines={5}
          placeholder='Conte um pouco sobre o seu estúdio...'
          style={[styles.textarea, {borderColor: theme.textSecondary, backgroundColor: theme.backgroundInput, color: theme.textInput}]}
          onChangeText={setDescription}
          value={description}
        />
        <Button label='Salvar' onPress={() => router.push("/tattoo-studio/home")}/>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 25, justifyContent:'space-between'},
  textarea: { borderWidth: 2, borderRadius: 15, padding: 15, height:200 },
}) 