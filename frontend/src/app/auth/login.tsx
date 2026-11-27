import React from 'react';
import { View, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { Text } from "@/components/AppText";
import { Formik, type FormikErrors } from 'formik';
import { Button } from '@/components/Button';
import { FormInput } from '@/components/FormInput';
import { Logo } from '@/components/Logo';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { api, ApiError} from "@/services/api"
import { useAuth } from "@/hooks/use-auth"
import { loginSchema } from '@/validations/loginSchema';
import { zodValidate } from '@/validations/zodValidate';

type LoginValues = {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const theme = useTheme();
  const { login } = useAuth();

  return (
    <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
      <Logo />
      <Formik<LoginValues>
        initialValues={{ email: "", password: ""}}
        validate={zodValidate(loginSchema)}
        onSubmit={async (values, { setSubmitting, setStatus }) => {
          try {
            const { token, user, tattooStudioId, tattooArtistId } = await api.login(values.email, values.password);
            await login({ token, userId: user.id, email: user.email, tattooStudioId, tattooArtistId });
            router.replace("/home")
          } catch (error) {
            setStatus(error instanceof ApiError ? error.message: "Erro de conexão. Tente novamente.")
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting, status}) => (
          <View>
            {status && <Text style={{ color: "red", textAlign: "center", marginBottom: 12 }}>{status}</Text>}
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
            
            <Button label='Entrar' onPress={()=> handleSubmit()} disabled={isSubmitting}></Button>

          </View>
        )}
      </Formik>
      <Text style={[{color: theme.text, fontWeight: 700, textAlign: 'center', fontSize:18}]}>
          Não tem uma conta? 
        <Text style={[{fontWeight: "700", color: theme.backgroundElement}]} onPress={() => router.push("/auth/register")}> Cadastre-se</Text></Text>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
})