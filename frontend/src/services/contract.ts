import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { ApiError, apiUrl } from "@/services/api";

export async function downloadContract(token: string, bookingId: string): Promise<void> {
    if (!(await Sharing.isAvailableAsync())) {
        throw new ApiError(0, "Não é possível compartilhar arquivos neste aparelho");
    }

    const destination = new File(Paths.cache, `contrato-${bookingId}.pdf`);
    if (destination.exists) destination.delete();

    const task = File.createDownloadTask(apiUrl(`/bookings/${bookingId}/contract`), destination, {
        headers: { Authorization: `Bearer ${token}` },
    });
    const file = await task.downloadAsync();
    if (!file) {
        throw new ApiError(0, "O download do contrato foi interrompido");
    }

    await Sharing.shareAsync(file.uri, {
        mimeType: "application/pdf",
        UTI: "com.adobe.pdf",
        dialogTitle: "Contrato de guest spot",
    });
}
