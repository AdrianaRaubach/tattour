import React from 'react';
import { View, StyleSheet, Text, ScrollView } from "react-native";
import { Formik, type FormikErrors } from 'formik';
import { Button } from '@/components/Button';
import { FormInput } from '@/components/FormInput';
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { FormHeader } from "@/components/FormHeader"
import { SegmentedToggle } from '@/components/SegmentToggle';
import { addTattooStudioSchema, type AddTattooStudioValues } from "@/validations/addTattooStudioSchema"
import { zodValidate } from '@/validations/zodValidate';


export default function RegisterScreen() {
  const theme = useTheme();
  
  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      <FormHeader title="Criar conta" description="Prencha seus dados para começar"/>
      <Formik<AddTattooStudioValues>
        initialValues={{ 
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
        }}
        validate={zodValidate(addTattooStudioSchema)}
        onSubmit={(values, { setSubmitting }) => {
          console.log(values);
          setSubmitting(false);
        }}
      >
        {({ handleChange, handleBlur, setFieldValue, handleSubmit, values, errors, touched, isSubmitting}) => (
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
            <Text style={[styles.label, { color: theme.text, fontSize: 14}]}>ENDEREÇO PESSOAL</Text>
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
            <Button label='Salvar alterações' onPress={()=> handleSubmit()} disabled={isSubmitting}></Button>

          </View>
        )}
      </Formik>
      <Text style={[{color: theme.text, fontWeight: 700, textAlign: 'center', fontSize:18}]}>Já tem uma conta? <Text style={[{color: theme.backgroundElement, fontWeight: 700}]} onPress={() => router.replace("/auth/login")}>Entrar</Text></Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: 24, gap: 40 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6 },
})