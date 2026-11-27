import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Checkbox from "expo-checkbox";
import { router } from "expo-router";
import { FontAwesome6 } from "@expo/vector-icons";
import { Text } from "@/components/AppText";
import { Button } from "@/components/Button";
import { FormInput } from "@/components/FormInput";
import { IdentityCamera } from "@/components/IdentityCamera";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/hooks/use-auth";
import { useIdentity } from "@/hooks/use-identity";
import { api, ApiError, type IdentityChallenge, type PhotoUpload } from "@/services/api";
import { isValidCpf } from "@/utils/cpf";
import { formatDateBR } from "@/utils/format";
import { maskCpf, maskDate, maskedDateToIso } from "@/utils/masks";

type Step = "intro" | "data" | "frontal" | "action" | "sending" | "done" | "failed";
type Failure = { message: string; code?: string };

const DATA_CODES = ["NO_RECORD", "CPF_NOT_REGULAR", "DATA_MISMATCH", "INVALID_DATA"];
const FINAL_CODES = ["TOO_MANY_ATTEMPTS", "CPF_IN_USE"];
const CAPTURE_SECONDS = 110;
const STEP_NUMBER: Partial<Record<Step, number>> = { intro: 1, data: 2, frontal: 3, action: 4 };

const ACTION_TEXT = {
  TURN_HEAD: {
    instruction: "Agora vire o rosto para um dos lados",
    hint: "Gire a cabeça, não o celular, e tire a foto com o rosto virado.",
  },
  SMILE: {
    instruction: "Agora sorria para a câmera",
    hint: "Mostre um sorriso bem visível e tire a foto.",
  },
} as const;

function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function VerifyScreen() {
  const theme = useTheme();
  const { session } = useAuth();
  const identity = useIdentity();
  const [step, setStep] = useState<Step>("intro");
  const [consent, setConsent] = useState(false);
  const [cpf, setCpf] = useState("");
  const [birth, setBirth] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<IdentityChallenge | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [frontal, setFrontal] = useState<PhotoUpload | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [loading, setLoading] = useState(false);

  const token = session?.token;
  const tattooArtistId = session?.tattooArtistId;
  const current: Step = identity.verified && step !== "sending" ? "done" : step;

  useEffect(() => {
    if (!token || !tattooArtistId) return;
    api.getTattooArtist(token, tattooArtistId)
      .then((artist) => setCpf((value) => value || maskCpf(artist.cpf)))
      .catch(() => {});
  }, [token, tattooArtistId]);

  useEffect(() => {
    if (!deadline || (step !== "frontal" && step !== "action")) {
      setSecondsLeft(null);
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        setFrontal(null);
        setFailure({ code: "CHALLENGE_INVALID", message: "O tempo acabou. Comece a captura novamente." });
        setStep("failed");
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline, step]);

  function showFailure(error: unknown) {
    if (error instanceof ApiError && error.code === "ALREADY_VERIFIED") {
      identity.refresh();
      setStep("done");
      return;
    }

    setFailure(
      error instanceof ApiError
        ? { message: error.message, code: error.code }
        : { message: "Erro de conexão. Tente novamente." },
    );
    setStep("failed");
  }

  async function beginCapture() {
    if (!token) return;
    setLoading(true);
    setFormError(null);
    try {
      setChallenge(await api.createIdentityChallenge(token));
      setDeadline(Date.now() + CAPTURE_SECONDS * 1000);
      setFrontal(null);
      setStep("frontal");
    } catch (error) {
      showFailure(error);
    } finally {
      setLoading(false);
    }
  }

  async function submitData() {
    if (!isValidCpf(cpf)) return setFormError("Informe um CPF válido");
    if (!maskedDateToIso(birth)) return setFormError("Informe a data de nascimento no formato dd/mm/aaaa");
    await beginCapture();
  }

  async function submit(actionPhoto: PhotoUpload) {
    const birthDate = maskedDateToIso(birth);
    if (!token || !challenge || !frontal || !birthDate) return;

    setStep("sending");
    try {
      const result = await api.verifyIdentity(token, {
        challengeId: challenge.challengeId,
        cpf: cpf.replace(/\D/g, ""),
        birthDate,
        frontal,
        action: actionPhoto,
      });
      identity.markVerified(result.verifiedAt);
      setStep("done");
    } catch (error) {
      await identity.refresh();
      showFailure(error);
    } finally {
      setFrontal(null);
    }
  }

  function retry() {
    const code = failure?.code;
    setFailure(null);
    setChallenge(null);
    setDeadline(null);
    setFrontal(null);

    if (code && DATA_CODES.includes(code)) {
      setStep("data");
      return;
    }
    void beginCapture();
  }

  const stepNumber = STEP_NUMBER[current];
  const canRetry = !(failure?.code && FINAL_CODES.includes(failure.code)) && (identity.status?.attemptsRemaining ?? 1) > 0;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.frame, { borderColor: theme.backgroundElement }]}>
        <ScreenHeader title="Verificação de identidade" />
        <KeyboardAwareScrollView bottomOffset={24} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {stepNumber && <Text style={[styles.progress, { color: theme.textSecondary }]}>{`Passo ${stepNumber} de 4`}</Text>}

          {current === "intro" && (
            <>
              <View style={styles.center}>
                <FontAwesome6 name="id-card" size={64} color={theme.backgroundElement} />
                <Text style={[styles.title, { color: theme.textStrong }]}>Confirme que é você</Text>
                <Text style={[styles.paragraph, { color: theme.text }]}>
                  Para solicitar ou aprovar reservas, precisamos verificar a sua identidade. São poucos passos: seus dados,
                  uma foto de frente e uma foto fazendo uma ação, como sorrir.
                </Text>
              </View>
              <ConsentRow checked={consent} onChange={setConsent} />
              <Button label="Começar" disabled={!consent} onPress={() => setStep("data")} />
            </>
          )}

          {current === "data" && (
            <>
              <Text style={[styles.title, { color: theme.textStrong }]}>Seus dados</Text>
              <FormInput
                label="CPF"
                placeholder="000.000.000-00"
                keyboardType="numeric"
                value={cpf}
                onChangeText={(text) => setCpf(maskCpf(text))}
              />
              <FormInput
                label="Data de nascimento"
                placeholder="dd/mm/aaaa"
                keyboardType="numeric"
                value={birth}
                onChangeText={(text) => setBirth(maskDate(text))}
              />
              {formError && <Text style={styles.error}>{formError}</Text>}
              <Button label={loading ? "Aguarde..." : "Continuar"} disabled={loading} onPress={submitData} />
            </>
          )}

          {current === "frontal" && (
            <>
              <IdentityCamera
                instruction="Olhe de frente para a câmera"
                hint="Deixe o rosto dentro do oval, com boa luz e sem óculos escuros. Não sorria nesta foto."
                onCapture={(photo) => {
                  setFrontal(photo);
                  setStep("action");
                }}
              />
              {secondsLeft !== null && <Text style={[styles.countdown, { color: theme.textSecondary }]}>{`Tempo restante ${formatCountdown(secondsLeft)}`}</Text>}
            </>
          )}

          {current === "action" && challenge && (
            <>
              <IdentityCamera
                instruction={ACTION_TEXT[challenge.action].instruction}
                hint={ACTION_TEXT[challenge.action].hint}
                onCapture={submit}
              />
              {secondsLeft !== null && <Text style={[styles.countdown, { color: theme.textSecondary }]}>{`Tempo restante ${formatCountdown(secondsLeft)}`}</Text>}
            </>
          )}

          {current === "sending" && (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={theme.backgroundElement} />
              <Text style={[styles.title, { color: theme.textStrong }]}>Verificando a sua identidade</Text>
              <Text style={[styles.paragraph, { color: theme.textSecondary }]}>Isso pode levar alguns segundos.</Text>
            </View>
          )}

          {current === "done" && (
            <>
              <View style={styles.center}>
                <FontAwesome6 name="circle-check" size={72} color={theme.statusColorApproved} solid />
                <Text style={[styles.title, { color: theme.textStrong }]}>Identidade verificada</Text>
                <Text style={[styles.paragraph, { color: theme.text }]}>
                  Pronto! Agora você já pode solicitar e aprovar reservas.
                </Text>
                {identity.status?.verifiedAt && (
                  <Text style={{ color: theme.textSecondary }}>{`Verificada em ${formatDateBR(identity.status.verifiedAt.slice(0, 10))}`}</Text>
                )}
              </View>
              <Button label="Continuar" onPress={() => router.back()} />
            </>
          )}

          {current === "failed" && (
            <>
              <View style={styles.center}>
                <FontAwesome6 name="circle-xmark" size={72} color={theme.statusColorCancelled} solid />
                <Text style={[styles.title, { color: theme.textStrong }]}>Não foi possível verificar</Text>
                <Text style={[styles.paragraph, { color: theme.text }]}>{failure?.message}</Text>
                {identity.status && !identity.status.verified && (
                  <Text style={{ color: theme.textSecondary }}>{`Tentativas restantes hoje: ${identity.status.attemptsRemaining}`}</Text>
                )}
              </View>
              {canRetry && <Button label="Tentar novamente" disabled={loading} onPress={retry} />}
              <Button label="Voltar" onPress={() => router.back()} />
            </>
          )}
        </KeyboardAwareScrollView>
      </View>
    </View>
  );
}

function ConsentRow({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.consent}>
      <Checkbox value={checked} onValueChange={onChange} color={checked ? theme.backgroundElement : undefined} />
      <Text style={[styles.consentText, { color: theme.text }]}>
        Concordo com o uso da minha imagem facial somente para verificar a minha identidade. As fotos não ficam armazenadas.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  frame: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: "hidden" },
  content: { flexGrow: 1, justifyContent: "center", padding: 20, gap: 16 },
  center: { alignItems: "center", gap: 12, paddingVertical: 10 },
  title: { fontSize: 22, fontWeight: "600", textAlign: "center" },
  paragraph: { fontSize: 15, lineHeight: 22, textAlign: "center" },
  progress: { fontSize: 12, textAlign: "center" },
  countdown: { textAlign: "center", fontSize: 13 },
  error: { color: "red", textAlign: "center" },
  consent: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  consentText: { flex: 1, fontSize: 13, lineHeight: 19 },
});
