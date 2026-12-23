import { API_ENDPOINTS } from "../config/api";
import type { Midia } from "../interfaces/Midia";

export interface UploadMidiaResponse {
    id?: string;
    caminhoUrl?: string;
    filename?: string;
    url?: string;
}

export interface MidiaMetadadosPayload {
    altText?: string;
    autor?: string;
    legenda?: string;
    largura?: number;
    altura?: number;
    posicao?: number;
}

export class MidiaController {
    public static async listar(signal?: AbortSignal): Promise<Midia[]> {
        const resposta = await fetch(API_ENDPOINTS.midias, {
            credentials: "include",
            signal,
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao listar mídias (${resposta.status}).`);
        }

        const dados = (await resposta.json()) as Midia[] | { data?: Midia[] } | null;
        if (Array.isArray(dados)) return dados;
        return dados?.data ?? [];
    }

    public static async enviarArquivo(
        arquivo: File,
        metadados?: MidiaMetadadosPayload,
    ): Promise<string> {
        const formData = new FormData();
        formData.append("file", arquivo);

        if (metadados?.altText?.trim()) formData.append("altText", metadados.altText.trim());
        if (metadados?.autor?.trim()) formData.append("autor", metadados.autor.trim());
        if (metadados?.legenda?.trim()) formData.append("legenda", metadados.legenda.trim());
        if (metadados?.largura != null && metadados.largura > 0) {
            formData.append("largura", String(Math.round(metadados.largura)));
        }
        if (metadados?.altura != null && metadados.altura > 0) {
            formData.append("altura", String(Math.round(metadados.altura)));
        }
        if (metadados?.posicao != null) {
            formData.append("posicao", String(Math.round(metadados.posicao)));
        }

        const resposta = await fetch(API_ENDPOINTS.uploadAsset, {
            method: "POST",
            credentials: "include",
            body: formData,
        });

        if (!resposta.ok) {
            const detalhe = await resposta.text();
            throw new Error(detalhe || `Falha ao enviar arquivo (${resposta.status}).`);
        }

        const dados = (await resposta.json()) as UploadMidiaResponse;

        if (dados.caminhoUrl) return dados.caminhoUrl;
        if (dados.url) return dados.url;
        if (dados.filename) return API_ENDPOINTS.asset(dados.filename);

        throw new Error("O servidor não retornou a URL nem o nome do arquivo.");
    }

    public static async atualizarMetadados(
        id: string,
        metadados: MidiaMetadadosPayload,
    ): Promise<Midia> {
        const resposta = await fetch(`${API_ENDPOINTS.midias}/${id}`, {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                altText: metadados.altText?.trim() || undefined,
                autor: metadados.autor?.trim() || "",
                legenda: metadados.legenda?.trim() || "",
                largura: metadados.largura != null && metadados.largura > 0 ? Math.round(metadados.largura) : undefined,
                altura: metadados.altura != null && metadados.altura > 0 ? Math.round(metadados.altura) : undefined,
                posicao: metadados.posicao != null ? Math.round(metadados.posicao) : undefined,
            }),
        });

        if (!resposta.ok) {
            const detalhe = await resposta.text();
            throw new Error(detalhe || `Falha ao atualizar mídia (${resposta.status}).`);
        }

        return (await resposta.json()) as Midia;
    }
}
