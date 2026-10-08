import React from 'react';
import { View, StyleSheet, Text, ScrollView } from "react-native";
import { Formik, type FormikErrors } from 'formik';
import { Button } from '@/components/Button';
import { FormInput } from '@/components/FormInput';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { FormHeader } from "@/components/FormHeader"
import { SegmentedToggle } from '@/components/SegmentToggle';
import { registerSchema, type RegisterFormValues } from "@/validations/registerShema"
import { zodValidate } from '@/validations/zodValidate';
import { api, ApiError} from "@/services/api"
import { useAuth } from "@/hooks/use-auth"


export default function RegisterScreen() {
  const theme = useTheme();
  const { login } = useAuth();
  
  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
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
            zipCode: values.zipCode,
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
                onChangeText={handleChange("cpf")}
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
                  label='Cnpj'
                  autoCapitalize='none'
                  onChangeText={handleChange("cnpj")}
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
            <FormInput
              label='CEP'
              autoCapitalize='none'
              onChangeText={handleChange("zipCode")}
              onBlur={handleBlur('zipCode')}
              value={values.zipCode}
              error={errors.zipCode}
              touched={touched.zipCode}
            />
            <FormInput
              label='Cidade'
              autoCapitalize='none'
              onChangeText={handleChange("city")}
              onBlur={handleBlur('city')}
              value={values.city}
              error={errors.city}
              touched={touched.city}
            />
            <FormInput
              label='Estado'
              autoCapitalize='none'
              onChangeText={handleChange("state")}
              onBlur={handleBlur('state')}
              value={values.state}
              error={errors.state}
              touched={touched.state}
            />
            <FormInput
              label='Bairro'
              autoCapitalize='none'
              onChangeText={handleChange("neighborhood")}
              onBlur={handleBlur('neighborhood')}
              value={values.neighborhood}
              error={errors.neighborhood}
              touched={touched.neighborhood}
            />
            <FormInput
              label='Logradouro'
              autoCapitalize='none'
              onChangeText={handleChange("street")}
              onBlur={handleBlur('street')}
              value={values.street}
              error={errors.street}
              touched={touched.street}
            />
            <FormInput
              label='Número'
              autoCapitalize='none'
              onChangeText={handleChange("number")}
              onBlur={handleBlur('number')}
              value={values.number}
              error={errors.number}
              touched={touched.number}
            />
            <FormInput
              label='Complemento'
              autoCapitalize='none'
              onChangeText={handleChange("complement")}
              onBlur={handleBlur('complement')}
              value={values.complement}
              error={errors.complement}
              touched={touched.complement}
            />
            {status && <Text style={{ color: "red", textAlign: "center", marginBottom: 12 }}>{status}</Text>}
            <Button label='Cadastrar' onPress={()=> handleSubmit()} disabled={isSubmitting}></Button>
          </View>
        )}
      </Formik>
      <Text style={[{color: theme.text, fontWeight: 700, textAlign: 'center', fontSize:18}]}>Já tem uma conta? <Text style={[{color: theme.backgroundElement, fontWeight: 700}]} onPress={() => router.push("/auth/login")}>Entrar</Text></Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
})