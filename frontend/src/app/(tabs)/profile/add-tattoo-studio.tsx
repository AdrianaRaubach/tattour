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
import { addTattooStudioSchema, type AddTattooStudioValues } from "@/validations/addTattooStudioSchema"
import { zodValidate } from '@/validations/zodValidate';
import { AddressFields } from '@/components/AddressFields';
import { maskCnpj, maskCep } from '@/utils/masks';
import { api, ApiError } from "@/services/api";
import { FramedScreen } from "@/components/FramedScreen";

const EMPTY_VALUES: AddTattooStudioValues = {
  kind: "tattooStudio",
  tattooStudioName: "",
  cnpj: "",
  zipCode: "",
  city: "",
  street: "",
  neighborhood: "",
  state: "",
  number: "",
  complement: "",
};

export default function AddTattooStudioScreen() {
  const theme = useTheme();
  const { session, addProfile } = useAuth();
  const [initialValues, setInitialValues] = useState<AddTattooStudioValues>(EMPTY_VALUES);
  const tattooStudioId = session?.tattooStudioId;
  const editing = !!tattooStudioId;

  useEffect(() => {
    if (!session || !tattooStudioId) return;

    api.getTattooStudio(session.token, tattooStudioId)
      .then(({ tattooStudioName, cnpj, address }) => setInitialValues({
        kind: "tattooStudio",
        tattooStudioName,
        cnpj: maskCnpj(cnpj),
        zipCode: maskCep(address.zipCode),
        state: address.state.toUpperCase(),
        city: address.city,
        neighborhood: address.neighborhood,
        street: address.street,
        number: address.number,
        complement: address.complement ?? "",
      }))
      .catch(() => {});
  }, [session?.token, tattooStudioId]);

  return (
    <FramedScreen title={editing ? "Dados do estúdio" : "Perfil de estúdio"}>
      <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.container}>
        <FormHeader
          description={editing ? "Atualize os dados do seu estúdio" : "Preencha os dados para criar o perfil do seu estúdio"}
        />
        <Formik<AddTattooStudioValues>
          enableReinitialize
          initialValues={initialValues}
          validate={zodValidate(addTattooStudioSchema)}
          onSubmit={async (values, { setSubmitting, setStatus }) => {
            if (!session) return;

            const data = {
              tattooStudioName: values.tattooStudioName,
              cnpj: values.cnpj.replace(/[^0-9]/g, ""),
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
              if (tattooStudioId) {
                await api.updateTattooStudio(session.token, tattooStudioId, data);
                router.back();
                return;
              }

              const studio = await api.addTattooStudio(session.token, session.userId, data);
              await addProfile("tattooStudio", studio.id);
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
                options={[{ label: "Estúdio", value: "tattooStudio" }]}
                value={values.kind}
                onChange={() => {}}
              />
              <FormInput
                label='Nome do estúdio'
                autoCapitalize='none'
                onChangeText={handleChange("tattooStudioName")}
                onBlur={handleBlur('tattooStudioName')}
                value={values.tattooStudioName}
                error={errors.tattooStudioName}
                touched={touched.tattooStudioName}
              />
              <FormInput
                label='CNPJ'
                autoCapitalize='none'
                placeholder='00.000.000/0000-00'
                keyboardType='numeric'
                onChangeText={(text) => setFieldValue("cnpj", maskCnpj(text))}
                onBlur={handleBlur('cnpj')}
                value={values.cnpj}
                error={errors.cnpj}
                touched={touched.cnpj}
              />
              <Text style={[styles.label, { color: theme.text, fontSize: 14}]}>ENDEREÇO DO ESTÚDIO</Text>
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
