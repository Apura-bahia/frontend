import { API_ENDPOINTS } from "../config/api";
import type { Editorial } from "../interfaces/Editorial";

export class EditorialController {
    public static async listar(signal?: AbortSignal): Promise<Editorial[]> {
        const resposta = await fetch(API_ENDPOINTS.editoriais, {
            credentials: "include",
            signal,
        });

        if (!resposta.ok) {
            throw new Error(`Erro ao listar editoriais (${resposta.status}).`);
        }

        const dados = (await resposta.json()) as Editorial[] | { data?: Editorial[] } | null;
        if (Array.isArray(dados)) return dados;
        return dados?.data ?? [];
    }

    public static async criar(dados: { nome: string; slug?: string }): Promise<Editorial> {
        const resposta = await fetch(API_ENDPOINTS.editoriais, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(dados),
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new Error(erro || `Erro ao criar editorial (${resposta.status}).`);
        }

        return (await resposta.json()) as Editorial;
    }
}
