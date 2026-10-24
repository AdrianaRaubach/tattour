import { useCallback } from "react";
import { Alert } from "react-native";
import { useAuth } from "@/hooks/use-auth";
import { api, ApiError } from "@/services/api";

export function useToggleFavorite() {
  const { session } = useAuth();

  return useCallback(
    async (tattooStudioId: string, favorited: boolean): Promise<boolean> => {
      if (!session) return favorited;
      try {
        const result = await api.setFavoriteStudio(session.token, tattooStudioId, !favorited);
        return result.favorited;
      } catch (error) {
        Alert.alert("Não foi possível atualizar o favorito", error instanceof ApiError ? error.message : "Erro de conexão.");
        return favorited;
      }
    },
    [session]
  );
}
