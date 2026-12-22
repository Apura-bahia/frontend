import { API_ENDPOINTS } from "../config/api";
import type { Midia } from "../interfaces/Midia";

export interface UploadMidiaResponse {
    filename?: string;
    url?: string;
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

    public static async enviarArquivo(arquivo: File): Promise<string> {
        const formData = new FormData();
        formData.append("file", arquivo);

        const resposta = await fetch(API_ENDPOINTS.uploadAsset, {
            method: "POST",
            credentials: "include",
            body: formData,
        });

        if (!resposta.ok) {
            throw new Error(`Falha ao enviar arquivo (${resposta.status}).`);
        }

        const dados = (await resposta.json()) as UploadMidiaResponse;

        if (dados.url) return dados.url;
        if (dados.filename) return API_ENDPOINTS.asset(dados.filename);

        throw new Error("O servidor não retornou a URL nem o nome do arquivo.");
    }
}
