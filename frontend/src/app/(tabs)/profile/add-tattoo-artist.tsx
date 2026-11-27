import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import { Formik } from 'formik';
import { Button } from '@/components/Button';
import { FormInput } from '@/components/FormInput';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { FormHeader } from "@/components/FormHeader"
import { SegmentedToggle } from '@/components/SegmentToggle';
import { addTattooArtistSchema, type AddTattooArtistFormValues } from "@/validations/addTattooArtistSchema"
import { zodValidate } from '@/validations/zodValidate';
import { AddressFields } from '@/components/AddressFields';
import { maskCpf, maskCep } from '@/utils/masks';
import { api, ApiError } from "@/services/api";
import { FramedScreen } from "@/components/FramedScreen";

const EMPTY_VALUES: AddTattooArtistFormValues = {
  kind: "tattooArtist",
  name: "",
  cpf: "",
  zipCode: "",
  city: "",
  street: "",
  neighborhood: "",
  state: "",
  number: "",
  complement: "",
};

export default function AddTattooArtistScreen() {
  const theme = useTheme();
  const { session, addProfile } = useAuth();
  const [initialValues, setInitialValues] = useState<AddTattooArtistFormValues>(EMPTY_VALUES);
  const tattooArtistId = session?.tattooArtistId;
  const editing = !!tattooArtistId;

  useEffect(() => {
    if (!session || !tattooArtistId) return;

    api.getTattooArtist(session.token, tattooArtistId)
      .then(({ name, cpf, address }) => setInitialValues({
        kind: "tattooArtist",
        name,
        cpf: maskCpf(cpf),
        zipCode: maskCep(address.zipCode),
        state: address.state.toUpperCase(),
        city: address.city,
        neighborhood: address.neighborhood,
        street: address.street,
        number: address.number,
        complement: address.complement ?? "",
      }))
      .catch(() => {});
  }, [session?.token, tattooArtistId]);

  return (
    <FramedScreen title={editing ? "Dados pessoais" : "Perfil de tatuador"}>
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        <FormHeader
          description={editing ? "Atualize os dados do seu perfil de tatuador" : "Preencha seus dados para criar seu perfil de tatuador"}
        />
        <Formik<AddTattooArtistFormValues>
          enableReinitialize
          initialValues={initialValues}
          validate={zodValidate(addTattooArtistSchema)}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            if (!session) return;

            const data = {
              name: values.name,
              cpf: values.cpf.replace(/[^0-9]/g, ""),
              address: {
                zipCode: values.zipCode.replace(/[^0-9]/g, ""),
                state: values.state,
                city: values.city,
                neighborhood: values.neighborhood,
                street: values.street,
                number: values.number,
                complement: values.complement || undefined,
              },
            };

            try {
              if (tattooArtistId) {
                await api.updateTattooArtist(session.token, tattooArtistId, data);
                router.back();
                return;
              }

              const artist = await api.addTattooArtist(session.token, session.userId, data);
              await addProfile("tattooArtist", artist.id);
              router.replace("/home");
            } catch (error) {
              setStatus(error instanceof ApiError ? error.message : "Erro de conexão. Tente novamente.");
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ handleChange, handleBlur, setFieldValue, handleSubmit, values, errors, touched, isSubmitting, status}) => (
            <View>
              <SegmentedToggle
                label="Tipo de perfil"
                options={[{ label: "Tatuador", value: "tattooArtist" }]}
                value={values.kind}
                onChange={() => {}}
              />
              <FormInput
                label='Nome completo'
                autoCapitalize='none'
                onChangeText={handleChange("name")}
                onBlur={handleBlur('name')}
                value={values.name}
                error={errors.name}
                touched={touched.name}
              />
              <FormInput
                label='CPF'
                autoCapitalize='none'
                placeholder='000.000.000-00'
                keyboardType='numeric'
                onChangeText={(text) => setFieldValue("cpf", maskCpf(text))}
                onBlur={handleBlur('cpf')}
                value={values.cpf}
                error={errors.cpf}
                touched={touched.cpf}
              />
              <Text style={[styles.label, { color: theme.text, fontSize: 14}]}>ENDEREÇO PESSOAL</Text>
              <AddressFields />
              {status && <Text style={{ color: "red", textAlign: "center", marginBottom: 12 }}>{status}</Text>}
              <Button label={editing ? 'Salvar alterações' : 'Criar perfil'} onPress={()=> handleSubmit()} disabled={isSubmitting}></Button>

            </View>
          )}
        </Formik>
      </KeyboardAwareScrollView>
    </FramedScreen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
  label: { fontSize: 14, fontWeight: "400", marginBottom: 6 },
})
