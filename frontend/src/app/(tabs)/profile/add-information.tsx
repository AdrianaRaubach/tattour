import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import { Formik } from "formik";
import { useAuth } from "@/hooks/use-auth";
import { CardSelectItems } from "@/components/CardSelectItems";
import { FormInput } from "@/components/FormInput";
import { Button } from "@/components/Button";
import { api, ApiError } from "@/services/api";
import { router } from "expo-router";
import { STANDARD_FACILITIES, AMENITIES, ACCESSIBILITY } from "@/constants/studio-information";
import { FramedScreen } from "@/components/FramedScreen";

type AddInformationValues = {
  description: string;
  capacity: string;
  standardFacilities: string[];
  amenities: string[];
  accessibility: string[];
};

function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

function extractSelected(
  info: { kind: string; description: string; active: boolean }[],
  kind: string,
  options: string[]
) {
  const activeDescriptions = info
    .filter((item) => item.kind === kind && item.active)
    .map((item) => item.description.toLowerCase());
  return options.filter((option) => activeDescriptions.includes(option.toLowerCase()));
}

export default function AddInformationScreen() {
  const { session } = useAuth();
  const [initialValues, setInitialValues] = useState<AddInformationValues | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.tattooStudioId) return;

    api.getTattooStudio(session.token, session.tattooStudioId)
      .then((studio) => {
        setInitialValues({
          description: studio.description ?? "",
          capacity: String(studio.capacity ?? 1),
          standardFacilities: extractSelected(studio.additionalInformation, "STANDARD_FACILITIES", STANDARD_FACILITIES),
          amenities: extractSelected(studio.additionalInformation, "AMENITIES", AMENITIES),
          accessibility: extractSelected(studio.additionalInformation, "ACCESSIBILITY", ACCESSIBILITY),
        });
      })
      .catch((error) => {
        setLoadError(error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");
      });
  }, [session?.tattooStudioId]);

  if (loadError) {
    return (
      <FramedScreen title="Informações do estúdio">
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ color: "red" }}>{loadError}</Text>
        </View>
      </FramedScreen>
    );
  }

  if (!initialValues) {
    return (
      <FramedScreen title="Informações do estúdio">
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text>Carregando...</Text>
        </View>
      </FramedScreen>
    );
  }

  return (
    <FramedScreen title="Informações do estúdio">
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        <Formik<AddInformationValues>
          initialValues={initialValues}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            if (!session?.tattooStudioId) {
              setStatus("Você precisa estar logado como estúdio para salvar informações.");
              setSubmitting(false);
              return;
            }

            const additionalInformation = [
              ...values.standardFacilities.map((description) => ({ kind: "STANDARD_FACILITIES", description })),
              ...values.amenities.map((description) => ({ kind: "AMENITIES", description })),
              ...values.accessibility.map((description) => ({ kind: "ACCESSIBILITY", description })),
            ];

            try {
              await api.updateTattooStudioInformation(session.token, session.tattooStudioId, {
                description: values.description,
                capacity: Number(values.capacity),
                additionalInformation,
              });
              router.replace("/profile");
            } catch (error) {
              setStatus(error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, handleChange, setFieldValue, handleSubmit, isSubmitting, status }) => (
            <View style={styles.form}>
              {status && <Text style={{ color: "red", textAlign: "center" }}>{status}</Text>}

              <FormInput
                label="Quantos tatuadores o estúdio recebe por dia?"
                keyboardType="numeric"
                placeholder="1"
                onChangeText={handleChange("capacity")}
                value={values.capacity}
              />

              <CardSelectItems
                title="Estrutura"
                items={STANDARD_FACILITIES}
                selectedItems={values.standardFacilities}
                onToggleItem={(item) => setFieldValue("standardFacilities", toggle(values.standardFacilities, item))}
              />
              <CardSelectItems
                title="Comodidades"
                items={AMENITIES}
                selectedItems={values.amenities}
                onToggleItem={(item) => setFieldValue("amenities", toggle(values.amenities, item))}
              />
              <CardSelectItems
                title="Acessibilidade"
                items={ACCESSIBILITY}
                selectedItems={values.accessibility}
                onToggleItem={(item) => setFieldValue("accessibility", toggle(values.accessibility, item))}
              />

              <FormInput
                label="Fale um pouco do seu estúdio"
                multiline
                numberOfLines={5}
                placeholder="Conte um pouco sobre o seu estúdio..."
                style={{ height: 120, textAlignVertical: "top" }}
                onChangeText={handleChange("description")}
                value={values.description}
              />

              <Button label="Salvar" disabled={isSubmitting} onPress={() => handleSubmit()} />
            </View>
          )}
        </Formik>
      </KeyboardAwareScrollView>
    </FramedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, justifyContent: "space-between" },
  form: { gap: 15 },
});
