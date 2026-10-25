import { useRef } from "react";
import { View, StyleSheet } from "react-native";
import { useFormikContext } from "formik";
import { FormInput } from "@/components/FormInput";
import { StateSelect } from "@/components/StateSelect";
import { maskCep } from "@/utils/masks";
import { fetchAddressByCep } from "@/services/address";

type AddressValues = {
    zipCode: string;
    state: string;
    city: string;
    neighborhood: string;
    street: string;
    number: string;
    complement?: string;
};

export function AddressFields() {
    const { values, errors, touched, handleBlur, handleChange, setFieldValue, setFieldTouched } = useFormikContext<AddressValues>();
    const controller = useRef<AbortController | null>(null);

    async function handleZipCode(text: string) {
        const masked = maskCep(text);
        const digits = masked.replace(/\D/g, "");
        setFieldValue("zipCode", masked);

        controller.current?.abort();
        if (digits.length !== 8) return;

        controller.current = new AbortController();
        try {
            const address = await fetchAddressByCep(digits, controller.current.signal);
            if (!address) return;

            setFieldValue("state", address.state);
            setFieldValue("city", address.city);
            setFieldValue("neighborhood", address.neighborhood);
            setFieldValue("street", address.street);
        } catch {
            // requisição cancelada ou sem conexão: o usuário preenche manualmente
        }
    }

    return (
        <>
            <FormInput
                label="CEP"
                placeholder="00000-000"
                keyboardType="numeric"
                onChangeText={handleZipCode}
                onBlur={handleBlur("zipCode")}
                value={values.zipCode}
                error={errors.zipCode}
                touched={touched.zipCode}
            />
            <View style={styles.row}>
                <FormInput
                    label="Cidade"
                    placeholder="Cidade"
                    containerStyle={styles.grow}
                    onChangeText={handleChange("city")}
                    onBlur={handleBlur("city")}
                    value={values.city}
                    error={errors.city}
                    touched={touched.city}
                />
                <StateSelect
                    label="Estado"
                    containerStyle={styles.state}
                    value={values.state}
                    onChange={(uf) => setFieldValue("state", uf)}
                    onBlur={() => setFieldTouched("state", true)}
                    error={errors.state}
                    touched={touched.state}
                />
            </View>
            <FormInput
                label="Bairro"
                placeholder="Bairro"
                onChangeText={handleChange("neighborhood")}
                onBlur={handleBlur("neighborhood")}
                value={values.neighborhood}
                error={errors.neighborhood}
                touched={touched.neighborhood}
            />
            <View style={styles.row}>
                <FormInput
                    label="Logradouro"
                    placeholder="Rua, avenida..."
                    containerStyle={styles.grow}
                    onChangeText={handleChange("street")}
                    onBlur={handleBlur("street")}
                    value={values.street}
                    error={errors.street}
                    touched={touched.street}
                />
                <FormInput
                    label="Nº"
                    placeholder="123"
                    keyboardType="numeric"
                    containerStyle={styles.number}
                    onChangeText={handleChange("number")}
                    onBlur={handleBlur("number")}
                    value={values.number}
                    error={errors.number}
                    touched={touched.number}
                />
            </View>
            <FormInput
                label="Complemento"
                onChangeText={handleChange("complement")}
                onBlur={handleBlur("complement")}
                value={values.complement}
                error={errors.complement}
                touched={touched.complement}
            />
        </>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: "row", gap: 12 },
    grow: { flex: 1 },
    state: { width: 100 },
    number: { width: 90 },
})
