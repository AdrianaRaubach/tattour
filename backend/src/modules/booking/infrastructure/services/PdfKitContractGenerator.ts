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
import { NO_SHOW_PERCENTAGE } from "../../domain/services/cancellationPolicy.js";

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

            const paragraph = (text: string) => {
                if (doc.y > doc.page.height - 120) doc.addPage();
                doc.font("Helvetica").fontSize(10.5).fillColor(TEXT_COLOR)
                    .text(text, MARGIN, doc.y, { width: contentWidth, align: "justify" });
                doc.moveDown(0.4);
            };

            type Column = { label: string; x: number; width: number };
            const tableRow = (columns: Column[], values: string[], bold: boolean) => {
                if (doc.y > doc.page.height - 120) doc.addPage();
                const y = doc.y;
                doc.font(bold ? "Helvetica-Bold" : "Helvetica").fillColor(TEXT_COLOR).fontSize(10.5);
                const heights = columns.map((column, index) => doc.heightOfString(values[index], { width: column.width }));
                columns.forEach((column, index) => doc.text(values[index], column.x, y, { width: column.width }));
                doc.y = y + Math.max(16, ...heights.map((height) => height + 4));
                doc.x = MARGIN;
            };
            const tableHeader = (columns: Column[]) => {
                tableRow(columns, columns.map((column) => column.label), true);
                doc.strokeColor(LINE_COLOR).lineWidth(1).moveTo(MARGIN, doc.y - 4).lineTo(MARGIN + contentWidth, doc.y - 4).stroke();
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
            const dayColumns = [
                { label: "Data", x: MARGIN, width: 110 },
                { label: "Dia da semana", x: MARGIN + 110, width: 190 },
                { label: contract.chargeType === "DAILY_RATE" ? "Diária" : "Comissão", x: MARGIN + 300, width: contentWidth - 300 },
            ];
            tableHeader(dayColumns);
            for (const day of contract.days) {
                const value = contract.chargeType === "DAILY_RATE"
                    ? formatCurrency(day.dailyRate ?? 0)
                    : `${day.percentageValue ?? 0}%`;
                tableRow(dayColumns, [formatDateBR(day.date), weekdayName(weekdayOf(day.date)), value], false);
            }

            doc.moveDown(0.8);
            doc.font("Helvetica-Bold").fontSize(12).fillColor(TEXT_COLOR);
            if (contract.chargeType === "DAILY_RATE") {
                doc.text(`Valor total: ${formatCurrency(contract.totalAmount ?? 0)}`, MARGIN, doc.y, { width: contentWidth });
            } else {
                const percentages = [...new Set(contract.days.map((day) => day.percentageValue ?? 0))].join("% / ");
                doc.text(`Comissão: ${percentages}% sobre os atendimentos realizados no estúdio`, MARGIN, doc.y, { width: contentWidth });
            }

            const structure = contract.studioStructure;
            const listOrDefault = (items: string[]) => (items.length > 0 ? items.join(", ") : "Não informado");
            section("Estrutura disponibilizada pelo estúdio");
            field("Estrutura", listOrDefault(structure.standardFacilities));
            field("Comodidades", listOrDefault(structure.amenities));
            field("Acessibilidade", listOrDefault(structure.accessibility));
            doc.moveDown(0.4);
            paragraph("O ESTÚDIO se compromete a manter a estrutura acima disponível e em condições de uso durante todo o período contratado. A falta de item essencial ao trabalho do TATUADOR, sem substituição equivalente, equipara-se a cancelamento pelo ESTÚDIO nos dias afetados.");

            const policy = contract.cancellationPolicy;
            const referenceText = policy.referenceAmount != null
                ? `${formatCurrency(policy.referenceAmount)} (${policy.referenceDescription})`
                : policy.referenceDescription;
            const noShowAmount = policy.referenceAmount != null
                ? ` (${formatCurrency(Math.round(policy.referenceAmount * NO_SHOW_PERCENTAGE) / 100)})`
                : "";
            section("Cancelamento e multas");
            paragraph("1. Se o TATUADOR cancelar o agendamento, pagará ao ESTÚDIO a multa da tabela abaixo.");
            paragraph("2. Se o ESTÚDIO cancelar o agendamento, pagará ao TATUADOR a multa da tabela abaixo.");
            paragraph(`3. Se o TATUADOR não comparecer, o ESTÚDIO registrará o não comparecimento na plataforma e o TATUADOR pagará ao ESTÚDIO multa de ${NO_SHOW_PERCENTAGE}% do valor de referência${noShowAmount}.`);
            doc.moveDown(0.3);
            field("Valor de referência", referenceText);
            doc.moveDown(0.6);

            const fineColumns = [
                { label: "Cancelamento", x: MARGIN, width: 290 },
                { label: "Multa", x: MARGIN + 300, width: 60 },
                { label: "Valor", x: MARGIN + 370, width: contentWidth - 370 },
            ];
            tableHeader(fineColumns);
            for (const tier of policy.tiers) {
                const amount = tier.finePercentage === 0
                    ? "Sem multa"
                    : tier.fineAmount != null ? formatCurrency(tier.fineAmount) : `${tier.finePercentage}% da referência`;
                tableRow(fineColumns, [tier.period, `${tier.finePercentage}%`, amount], false);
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
