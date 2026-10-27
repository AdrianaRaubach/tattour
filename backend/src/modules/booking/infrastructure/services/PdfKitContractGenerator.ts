import PDFDocument from "pdfkit";
import { formatDateBR, weekdayOf } from "../../../../shared/domain/dates.js";
import {
    formatCnpj,
    formatCpf,
    formatCurrency,
    formatDateTimeBR,
    formatZipCode,
    weekdayName,
} from "../../../../shared/domain/formatters.js";
import type { BookingContract, ContractAddress } from "../../domain/entities/BookingContract.js";
import type { ContractGenerator } from "../../domain/services/ContractGenerator.js";

const BRAND_COLOR = "#6155F5";
const TEXT_COLOR = "#1E1E1E";
const MUTED_COLOR = "#60646C";
const LINE_COLOR = "#D9DBE0";
const MARGIN = 56;

function formatAddress(address: ContractAddress): string {
    const complement = address.complement ? `, ${address.complement}` : "";
    return `${address.street}, ${address.number}${complement} - ${address.neighborhood}, ${address.city}/${address.state.toUpperCase()} - CEP ${formatZipCode(address.zipCode)}`;
}

export class PdfKitContractGenerator implements ContractGenerator {
    generate(contract: BookingContract): Promise<Buffer> {
        return new Promise((resolve, reject) => {
            const doc = new PDFDocument({
                size: "A4",
                margin: MARGIN,
                info: { Title: `Contrato de guest spot ${contract.bookingId}`, Author: "Tattour" },
            });
            const chunks: Buffer[] = [];
            doc.on("data", (chunk: Buffer) => chunks.push(chunk));
            doc.on("end", () => resolve(Buffer.concat(chunks)));
            doc.on("error", reject);

            const contentWidth = doc.page.width - MARGIN * 2;
            const dates = contract.days.map((day) => day.date);
            const period = dates.length === 1
                ? formatDateBR(dates[0])
                : `${formatDateBR(dates[0])} a ${formatDateBR(dates[dates.length - 1])}`;

            const section = (title: string) => {
                if (doc.y > doc.page.height - 160) doc.addPage();
                doc.moveDown(1.2);
                doc.fillColor(BRAND_COLOR).font("Helvetica-Bold").fontSize(13).text(title);
                doc.moveDown(0.3);
                doc.strokeColor(LINE_COLOR).lineWidth(1)
                    .moveTo(MARGIN, doc.y).lineTo(MARGIN + contentWidth, doc.y).stroke();
                doc.moveDown(0.6);
                doc.fillColor(TEXT_COLOR).font("Helvetica").fontSize(11);
            };

            const field = (label: string, value: string) => {
                doc.font("Helvetica-Bold").fillColor(TEXT_COLOR).text(`${label}: `, { continued: true });
                doc.font("Helvetica").text(value);
            };

            doc.fillColor(BRAND_COLOR).font("Helvetica-Bold").fontSize(26).text("Tattour");
            doc.fillColor(MUTED_COLOR).font("Helvetica").fontSize(10).text("Seu aplicativo de guest");
            doc.moveDown(1);
            doc.fillColor(TEXT_COLOR).font("Helvetica-Bold").fontSize(18).text("Contrato de guest spot");
            doc.moveDown(0.3);
            doc.fillColor(MUTED_COLOR).font("Helvetica").fontSize(10)
                .text(`Agendamento ${contract.bookingId}`)
                .text(`Emitido em ${formatDateTimeBR(contract.issuedAt)}`);

            section("Estúdio");
            field("Nome", contract.studio.name);
            field("CNPJ", formatCnpj(contract.studio.cnpj));
            field("Endereço", formatAddress(contract.studio.address));

            section("Tatuador");
            field("Nome", contract.tattooArtist.name);
            field("CPF", formatCpf(contract.tattooArtist.cpf));
            field("Endereço", formatAddress(contract.tattooArtist.address));

            section("Condições do agendamento");
            field("Situação", "Aprovado");
            field("Período", period);
            field("Quantidade de dias", String(contract.days.length));
            field("Forma de cobrança", contract.chargeType === "DAILY_RATE" ? "Diária" : "Porcentagem sobre os atendimentos");

            section("Datas e valores");
            const columns = [
                { label: "Data", x: MARGIN, width: 110 },
                { label: "Dia da semana", x: MARGIN + 110, width: 190 },
                { label: contract.chargeType === "DAILY_RATE" ? "Diária" : "Comissão", x: MARGIN + 300, width: contentWidth - 300 },
            ];
            const row = (values: string[], bold: boolean) => {
                if (doc.y > doc.page.height - 120) doc.addPage();
                const y = doc.y;
                doc.font(bold ? "Helvetica-Bold" : "Helvetica").fillColor(TEXT_COLOR).fontSize(10.5);
                columns.forEach((column, index) => doc.text(values[index], column.x, y, { width: column.width }));
                doc.y = y + 16;
                doc.x = MARGIN;
            };
            row(columns.map((column) => column.label), true);
            doc.strokeColor(LINE_COLOR).lineWidth(1).moveTo(MARGIN, doc.y - 4).lineTo(MARGIN + contentWidth, doc.y - 4).stroke();
            for (const day of contract.days) {
                const value = contract.chargeType === "DAILY_RATE"
                    ? formatCurrency(day.dailyRate ?? 0)
                    : `${day.percentageValue ?? 0}%`;
                row([formatDateBR(day.date), weekdayName(weekdayOf(day.date)), value], false);
            }

            doc.moveDown(0.8);
            doc.font("Helvetica-Bold").fontSize(12).fillColor(TEXT_COLOR);
            if (contract.chargeType === "DAILY_RATE") {
                doc.text(`Valor total: ${formatCurrency(contract.totalAmount ?? 0)}`, MARGIN, doc.y, { width: contentWidth });
            } else {
                const percentages = [...new Set(contract.days.map((day) => day.percentageValue ?? 0))].join("% / ");
                doc.text(`Comissão: ${percentages}% sobre os atendimentos realizados no estúdio`, MARGIN, doc.y, { width: contentWidth });
            }

            if (doc.y > doc.page.height - 200) doc.addPage();
            doc.moveDown(4);
            const signatureY = doc.y;
            const signatureWidth = (contentWidth - 40) / 2;
            [
                { x: MARGIN, name: contract.studio.name, role: "Estúdio" },
                { x: MARGIN + signatureWidth + 40, name: contract.tattooArtist.name, role: "Tatuador" },
            ].forEach((signature) => {
                doc.strokeColor(TEXT_COLOR).lineWidth(0.8)
                    .moveTo(signature.x, signatureY).lineTo(signature.x + signatureWidth, signatureY).stroke();
                doc.font("Helvetica-Bold").fontSize(10).fillColor(TEXT_COLOR)
                    .text(signature.name, signature.x, signatureY + 6, { width: signatureWidth, align: "center" });
                doc.font("Helvetica").fontSize(9).fillColor(MUTED_COLOR)
                    .text(signature.role, signature.x, doc.y, { width: signatureWidth, align: "center" });
            });

            doc.fontSize(8).fillColor(MUTED_COLOR).font("Helvetica")
                .text(
                    "Documento gerado pela plataforma Tattour com as condições do agendamento aprovado pelo estúdio.",
                    MARGIN,
                    doc.page.height - MARGIN - 10,
                    { width: contentWidth, align: "center", lineBreak: false },
                );

            doc.end();
        });
    }
}
