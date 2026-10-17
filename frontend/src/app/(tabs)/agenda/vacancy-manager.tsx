import React, { useState, useEffect } from "react";
import { ScrollView, View, StyleSheet, Text, Pressable } from "react-native";
import { Formik } from "formik";
import { router } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import Checkbox from "expo-checkbox";
import { DatePickerModal } from "react-native-paper-dates";
import { CardSelectItems } from "@/components/CardSelectItems";
import { SelectItem } from "@/components/SelectItem";
import { InputItem } from "@/components/InputItem";
import { Button } from "@/components/Button";
import { TimeField } from "@/components/TimeField";
import { DateField } from "@/components/DateField";
import { api, ApiError } from "@/services/api";
import { useAuth } from "@/hooks/use-auth";

type Facility = { id: string; description: string };

type VacancyFormValues = {
  dateMode: "ALL_DAYS" | "BUSINESS_DAYS" | "SPECIFIC_DATES";
  startDate?: Date;
  endDate?: Date;
  dates: Date[];
  startTime: string;
  endTime: string;
  quantityPerDate: string;
  chargeByDailyRate: boolean;
  chargeByPercentage: boolean;
  dailyRate: string;
  percentageValue: string;
  infrastructureIds: string[];
};

const initialValues: VacancyFormValues = {
  dateMode: "ALL_DAYS",
  startDate: undefined,
  endDate: undefined,
  dates: [],
  startTime: "",
  endTime: "",
  quantityPerDate: "",
  chargeByDailyRate: false,
  chargeByPercentage: false,
  dailyRate: "",
  percentageValue: "",
  infrastructureIds: [],
};

export default function VacancyManagerScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const [datesVisible, setDatesVisible] = useState(false);
  const [facilities, setFacilities] = useState<Facility[]>([])

  useEffect(() => {
    if (!session?.tattooStudioId) return;

    api.getTattooStudio(session.token, session.tattooStudioId).then((studio) => {
      const active = studio.additionalInformation
        .filter((item) => item.kind === "STANDARD_FACILITIES" && item.active)
        .map((item) => ({ id: item.id, description: item.description }));
      setFacilities(active);
    })
  }, [session?.tattooStudioId]);

  return (
    <ScrollView contentContainerStyle={[styles.container, { 
        backgroundColor: theme.background,
        }]}>
      <Formik<VacancyFormValues>
        initialValues={initialValues}
         onSubmit={async (values, { setSubmitting, setStatus }) => {
          if(!session?.tattooStudioId) {
            setStatus("Você precisa estar logado como estúdio para criar vagas.")
            setSubmitting(false);
            return;
          }
          const infrastructureIds = values.infrastructureIds
            .map((description) => facilities.find((f) => f.description === description)?.id)
            .filter((id): id is string => Boolean(id));
          const payload = {
            dateMode: values.dateMode,
            startTime: values.startTime,
            endTime: values.endTime,
            quantityPerDate: Number(values.quantityPerDate),
            dailyRate: values.chargeByDailyRate ? Number(values.dailyRate) : undefined,
            percentageValue: values.chargeByPercentage ? Number(values.percentageValue) : undefined,
            infrastructureIds: infrastructureIds,
            ...(values.dateMode === "SPECIFIC_DATES"
              ? { dates: values.dates.map((d) => d.toISOString()) }
              : {
                startDate: values.startDate?.toISOString(),
                endDate: values.endDate?.toISOString(),
              }),
          };
          try {
            await api.createVacancy(session.token, session.tattooStudioId, payload);
            router.replace("/agenda")
          } catch (error) {
            setStatus(error instanceof ApiError ? error.message: "Erro de conexão. Tente novamente.")
          } finally {
            setSubmitting(false);
          }
        }}
      >
        {({ values, handleChange, setFieldValue, handleSubmit, isSubmitting, status }) => (
          <View style={[{backgroundColor: theme.background, borderRadius: 18, borderColor: theme.backgroundElement, borderWidth: 1, shadowColor: theme.backgroundElement, shadowOpacity: 0.5, padding: 15, gap: 20 }]}>
            {status && <Text style={{ color: "red", textAlign: "center", marginBottom: 12 }}>{status}</Text>}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>
                Horário das vagas
              </Text>
              <View style={styles.selectRow}>
                <TimeField
                  icon="clock"
                  placeholder="10:00"
                  value={values.startTime}
                  onChange={(v) => setFieldValue("startTime", v)}
                />
                <TimeField
                  icon="clock"
                  placeholder="18:00"
                  value={values.endTime}
                  onChange={(v) => setFieldValue("endTime", v)}
                />
              </View>
            </View>

            <View style={[styles.section, {borderColor: theme.backgroundElement}]}>
              <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>
                Datas
              </Text>

              <View style={styles.selectRow}>
                <SelectItem
                  label="Todos os dias"
                  selected={values.dateMode === "ALL_DAYS"}
                  onPress={() => setFieldValue("dateMode", "ALL_DAYS")}
                />
                <SelectItem
                  label="Dias úteis"
                  selected={values.dateMode === "BUSINESS_DAYS"}
                  onPress={() => setFieldValue("dateMode", "BUSINESS_DAYS")}
                />
                <SelectItem
                  label="Escolher datas"
                  selected={values.dateMode === "SPECIFIC_DATES"}
                  onPress={() => setFieldValue("dateMode", "SPECIFIC_DATES")}
                />
              </View>

              {(values.dateMode === "ALL_DAYS" || values.dateMode === "BUSINESS_DAYS") && (
                <View style={styles.selectRow}>
                  <DateField
                    icon="calendar"
                    placeholder="01/11/2026"
                    value={values.startDate}
                    onChange={(d) => setFieldValue("startDate", d)}
                  />
                  <DateField
                    icon="calendar"
                    placeholder="30/11/2026"
                    value={values.endDate}
                    onChange={(d) => setFieldValue("endDate", d)}
                  />
                </View>
              )}

              {values.dateMode === "SPECIFIC_DATES" && (
                <>
                  <Pressable onPress={() => setDatesVisible(true)}>
                    <InputItem
                      icon="calendar"
                      placeholder="Selecionar datas"
                      value={values.dates.length ? `${values.dates.length} data(s) selecionada(s)` : ""}
                      editable={false}
                      pointerEvents="none"
                    />
                  </Pressable>
                  <DatePickerModal
                    locale="pt"
                    mode="multiple"
                    visible={datesVisible}
                    dates={values.dates}
                    onDismiss={() => setDatesVisible(false)}
                    onConfirm={({ dates }) => {
                      setDatesVisible(false);
                      setFieldValue("dates", dates ?? []);
                    }}
                  />
                </>
              )}

              <Text style={[styles.helperText, { color: theme.textSecondary }]}>
                Ao marcar as opções todos os dias ou dias úteis deverá ser preenchida a data
                inicial e a data final. Ao selecionar a opção "Escolher datas", toque no campo
                para escolher todas as datas no calendário.
              </Text>
            </View>

            <View style={[styles.section, {borderColor: theme.backgroundElement}]}>
              <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>
                Quantidade de vagas
              </Text>
              <InputItem
                autoCapitalize="none"
                keyboardType="numeric"
                placeholder="2"
                value={values.quantityPerDate}
                onChangeText={handleChange("quantityPerDate")}
              />
              <Text style={[styles.helperText, { color: theme.textSecondary }]}>
                A quantidade de vagas refere-se ao total de vagas disponibilizadas em cada uma
                das datas selecionadas.
              </Text>
            </View>

            <View style={[styles.section, {borderColor: theme.backgroundElement}]}>
              <Text style={[styles.sectionTitle, { color: theme.backgroundElement }]}>
                Tipo de cobrança
              </Text>

              <View style={styles.selectRow}>
                <View style={{ flex: 1 }}>
                  <View style={styles.checkboxRow}>
                    <Checkbox value={values.chargeByDailyRate} onValueChange={(v) => setFieldValue("chargeByDailyRate", v)} />
                    <Text style={{ color: theme.text }}>Diária</Text>
                  </View>
                  <InputItem
                    keyboardType="numeric"
                    placeholder="R$150,00"
                    icon="money-bill-wave"
                    editable={values.chargeByDailyRate}
                    value={values.dailyRate}
                    onChangeText={handleChange("dailyRate")}
                    containerStyle={{ flex: 1 }}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.checkboxRow}>
                    <Checkbox value={values.chargeByPercentage} onValueChange={(v) => setFieldValue("chargeByPercentage", v)} />
                    <Text style={{ color: theme.text }}>Porcentagem</Text>
                  </View>
                  <InputItem
                    keyboardType="numeric"
                    placeholder="10%"
                    icon="percentage"
                    editable={values.chargeByPercentage}
                    value={values.percentageValue}
                    onChangeText={handleChange("percentageValue")}
                    containerStyle={{ flex: 1 }}
                  />
                </View>
              </View>

              <Text style={[styles.helperText, { color: theme.textSecondary }]}>
                Se ambas as opções forem preenchidas, ficará a cargo do tatuador escolher qual
                será o tipo de cobrança.
              </Text>
            </View>

            <View>
              <CardSelectItems
                title="Estrutura disponibilizada"
                items={facilities.map((f) => f.description)}
                selectedItems={values.infrastructureIds}
                onToggleItem={(item) =>
                  setFieldValue(
                    "infrastructureIds",
                    values.infrastructureIds.includes(item)
                      ? values.infrastructureIds.filter((i) => i !== item)
                      : [...values.infrastructureIds, item]
                  )
                }
              />
              <Button
                label="Confirmar"
                disabled={isSubmitting}
                onPress={() => {
                  handleSubmit()
                }}
              />
            </View>
          </View>
        )}
      </Formik>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 25, gap: 20 },
  section: { gap: 10, paddingBottom: 20, borderBottomWidth: 1 },
  sectionTitle: { fontWeight: "700", fontSize: 20 },
  selectRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  helperText: { fontSize: 13 },
  checkboxRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    shadowOpacity: 0.5,
    gap: 15,
    padding: 10,
  },
});
