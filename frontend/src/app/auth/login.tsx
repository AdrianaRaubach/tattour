import React from 'react';
import { ScrollView, View, StyleSheet, Text } from "react-native";
import { Formik, type FormikErrors } from 'formik';
import { Button } from '@/components/Button';
import { FormInput } from '@/components/FormInput';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";

type LoginValues = {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const theme = useTheme();
  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background}]}>
      <Formik<LoginValues>
        initialValues={{ email: "", password: ""}}
        validate={(values) => {
          const errors: FormikErrors<LoginValues> = {};
          if (!values.email) {
            errors.email = "Informe o e-mail";
          } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)) {
            errors.email = "E-mail inválido"
          }
          if (!values.password) {
            errors.password = "Informe a senha"
          }
          return errors;
        }}
        onSubmit={(values, { setSubmitting }) => {
          console.log(values)
          router.push("/tattoo-studio/home")
          setSubmitting(false);
        }}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting}) => (
          <View>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
})