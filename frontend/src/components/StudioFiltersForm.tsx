import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/components/AppText";
import type { ReactNode } from "react";
import { Formik } from "formik";
import Checkbox from "expo-checkbox";
import { useTheme } from "@/hooks/use-theme";
import { CardSelectItems } from "@/components/CardSelectItems";
import { DateField } from "@/components/DateField";
import { InputItem } from "@/components/InputItem";
import { Button } from "@/components/Button";
import { STANDARD_FACILITIES, AMENITIES, ACCESSIBILITY } from "@/constants/studio-information";
import type { StudioSearchFilters } from "@/services/api";
import { toDateParam } from "@/utils/format";

export type StudioFilterValues = {
  startDate?: Date;
  endDate?: Date;
  chargeByPercentage: boolean;
  percentageMin: string;
  percentageMax: string;
  chargeByDailyRate: boolean;
  dailyRateMin: string;
  dailyRateMax: string;
  structure: string[];
  amenities: string[];
  accessibility: string[];
};

export const EMPTY_FILTER_VALUES: StudioFilterValues = {
  startDate: undefined,
  endDate: undefined,
  chargeByPercentage: false,
  percentageMin: "",
  percentageMax: "",
  chargeByDailyRate: false,
  dailyRateMin: "",
  dailyRateMax: "",
  structure: [],
  amenities: [],
  accessibility: [],
};

function toNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const number = Number(value.replace(",", "."));
  return Number.isNaN(number) ? undefined : number;
}

export function toApiFilters(values: StudioFilterValues): StudioSearchFilters {
  return {
    startDate: values.startDate ? toDateParam(values.startDate) : undefined,
    endDate: values.endDate ? toDateParam(values.endDate) : undefined,
    percentageMin: values.chargeByPercentage ? toNumber(values.percentageMin) : undefined,
    percentageMax: values.chargeByPercentage ? toNumber(values.percentageMax) : undefined,
    dailyRateMin: values.chargeByDailyRate ? toNumber(values.dailyRateMin) : undefined,
    dailyRateMax: values.chargeByDailyRate ? toNumber(values.dailyRateMax) : undefined,
    structure: values.structure,
    amenities: values.amenities,
    accessibility: values.accessibility,
  };
}

function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.section, { backgroundColor: theme.backgroundCard }]}>
      <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>{title}</Text>
      {children}
    </View>
  );
}

interface StudioFiltersFormProps {
  initialValues: StudioFilterValues;
  onSubmit: (values: StudioFilterValues) => void;
}

export function StudioFiltersForm({ initialValues, onSubmit }: StudioFiltersFormProps) {
  const theme = useTheme();

  return (
    <Formik<StudioFilterValues> initialValues={initialValues} enableReinitialize onSubmit={onSubmit}>
      {({ values, setFieldValue, handleChange, handleSubmit, resetForm }) => (
        <View style={styles.container}>
          <Section title="Período">
            <View style={styles.row}>
              <DateField icon="calendar" placeholder="De" value={values.startDate} onChange={(date) => setFieldValue("startDate", date)} />
              <DateField icon="calendar" placeholder="Até" value={values.endDate} onChange={(date) => setFieldValue("endDate", date)} />
            </View>
          </Section>

          <Section title="Tipo de cobrança">
            <View style={styles.checkboxRow}>
              <Checkbox
                value={values.chargeByPercentage}
                onValueChange={(value) => setFieldValue("chargeByPercentage", value)}
                color={values.chargeByPercentage ? theme.backgroundElement : undefined}
              />
              <Text style={{ color: theme.text }}>Porcentagem (%)</Text>
            </View>
            <View style={styles.row}>
              <InputItem keyboardType="numeric" placeholder="De 5%" editable={values.chargeByPercentage}
                value={values.percentageMin} onChangeText={handleChange("percentageMin")} containerStyle={styles.field} />
              <InputItem keyboardType="numeric" placeholder="Até 25%" editable={values.chargeByPercentage}
                value={values.percentageMax} onChangeText={handleChange("percentageMax")} containerStyle={styles.field} />
            </View>

            <View style={styles.checkboxRow}>
              <Checkbox
                value={values.chargeByDailyRate}
                onValueChange={(value) => setFieldValue("chargeByDailyRate", value)}
                color={values.chargeByDailyRate ? theme.backgroundElement : undefined}
              />
              <Text style={{ color: theme.text }}>Diária</Text>
            </View>
            <View style={styles.row}>
              <InputItem keyboardType="numeric" placeholder="De R$ 100" editable={values.chargeByDailyRate}
                value={values.dailyRateMin} onChangeText={handleChange("dailyRateMin")} containerStyle={styles.field} />
              <InputItem keyboardType="numeric" placeholder="Até R$ 400" editable={values.chargeByDailyRate}
                value={values.dailyRateMax} onChangeText={handleChange("dailyRateMax")} containerStyle={styles.field} />
            </View>
          </Section>

          <CardSelectItems
            title="Estrutura"
            items={STANDARD_FACILITIES}
            selectedItems={values.structure}
            onToggleItem={(item) => setFieldValue("structure", toggle(values.structure, item))}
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

          <Button label="Buscar" onPress={() => handleSubmit()} />
          <Pressable
            onPress={() => {
              resetForm({ values: EMPTY_FILTER_VALUES });
              onSubmit(EMPTY_FILTER_VALUES);
            }}
            hitSlop={8}
          >
            <Text style={[styles.clear, { color: theme.backgroundElement }]}>Limpar filtros</Text>
          </Pressable>
        </View>
      )}
    </Formik>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  section: { padding: 15, borderRadius: 15, gap: 10 },
  sectionTitle: { fontWeight: "700", fontSize: 20 },
  row: { flexDirection: "row", gap: 10 },
  checkboxRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  field: { flex: 1, marginBottom: 0 },
  clear: { textAlign: "center", fontWeight: "600" },
});
