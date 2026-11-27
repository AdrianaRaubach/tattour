import React from 'react';
import { View, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import { Formik, type FormikErrors } from 'formik';
import { Button } from '@/components/Button';
import { FormInput } from '@/components/FormInput';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { FormHeader } from "@/components/FormHeader"
import { SegmentedToggle } from '@/components/SegmentToggle';
import { registerSchema, type RegisterFormValues } from "@/validations/registerShema"
import { zodValidate } from '@/validations/zodValidate';
import { AddressFields } from '@/components/AddressFields';
import { maskCpf, maskCnpj } from '@/utils/masks';
import { api, ApiError} from "@/services/api"
import { useAuth } from "@/hooks/use-auth"


export default function RegisterScreen() {
  const theme = useTheme();
  const { login } = useAuth();
  
  return (
    <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      <FormHeader title="Criar conta" description="Prencha seus dados para começar"/>
      <Formik<RegisterFormValues>
        initialValues={{ 
          kind: "tattooArtist", 
          name: "", 
          cpf: "", 
          tattooStudioName: "", 
          cnpj: "", 
          email: "", 
          password: "", 
          confirmPassword: "",
          zipCode: "",
          city: "",
          street: "",
          neighborhood: "",
          state: "",
          number: "",
          complement: "",
        }}
        validate={zodValidate(registerSchema)}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          const address = {
            zipCode: values.zipCode.replace(/[^0-9]/g, ""),
            state: values.state,
            city: values.city,
            neighborhood: values.neighborhood,
            street: values.street,
            number: values.number,
            complement: values.complement || undefined,
          };

          try {
            if (values.kind === "tattooStudio") {
              await api.registerTattooStudio({
                tattooStudioName: values.tattooStudioName,
                email: values.email,
                cnpj: values.cnpj,
                password: values.password,
                address,
              });
            } else {
              await api.registerTattooArtist({
                name: values.name,
                email: values.email,
                cpf: values.cpf,
                password: values.password,
                address,
              });
            }

            router.replace("/auth/login");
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
              label="Tipo da conta"
              options={[
                { label: "Tatuador", value: "tattooArtist" },
                { label: "Estúdio", value: "tattooStudio" },
              ]}
              value={values.kind}
              onChange={(v) => setFieldValue("kind", v)}
            />

          {values.kind === "tattooArtist" && (
            <>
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
              </>
            )}
            {values.kind === "tattooStudio" && (
              <>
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
              </>
            )}
            <FormInput
              label='E-mail'
              autoCapitalize='none'
              keyboardType='email-address'
              onChangeText={handleChange("email")}
              onBlur={handleBlur('email')}
              value={values.email}
              error={errors.email}
              touched={touched.email}
            />
            <FormInput
              label='Senha'
              secureTextEntry
              onChangeText={handleChange("password")}
              onBlur={handleBlur('password')}
              value={values.password}
              error={errors.password}
              touched={touched.password}
            />
            <FormInput
              label='Confirmar senha'
              secureTextEntry
              onChangeText={handleChange("confirmPassword")}
              onBlur={handleBlur('confirmPassword')}
              value={values.confirmPassword}
              error={errors.confirmPassword}
              touched={touched.confirmPassword}
            />
            <AddressFields />
            {status && <Text style={{ color: "red", textAlign: "center", marginBottom: 12 }}>{status}</Text>}
            <Button label='Cadastrar' onPress={()=> handleSubmit()} disabled={isSubmitting}></Button>
          </View>
        )}
      </Formik>
      <Text style={[{color: theme.text, fontWeight: 700, textAlign: 'center', fontSize:18}]}>Já tem uma conta? <Text style={[{color: theme.backgroundElement, fontWeight: 700}]} onPress={() => router.push("/auth/login")}>Entrar</Text></Text>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
})