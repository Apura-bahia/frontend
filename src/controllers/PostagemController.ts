import type { ArticleRequest, ArticleResponse } from "../interfaces/Postagem";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";
const POSTAGENS_ENDPOINT = `${API_BASE_URL}/postagens`;

export class PostagemController {
    public static async getPostagens(signal?: AbortSignal): Promise<ArticleResponse[]> {
        try {
            const response: Response = await fetch(POSTAGENS_ENDPOINT, { signal });
            if (!response.ok) {
                throw new Error(`Erro ao buscar postagens: ${response.status}`);
            }

            const responseData = await response.json();
            return responseData.data ?? responseData.content ?? responseData;
        } catch (error: unknown) {
            console.error(error);
            throw error;
        }
    }

    public static async criarPostagem(postagem: ArticleRequest, signal?: AbortSignal): Promise<ArticleResponse> {
        const token = localStorage.getItem("token");

        try {
            const response: Response = await fetch(POSTAGENS_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify(postagem),
                credentials: "include",
                signal,
            });

            if (!response.ok) {
                const erro = await response.text();
                throw new Error(erro || `Erro ao cadastrar postagem: ${response.status}`);
            }

            const responseData = await response.json();
            return responseData.data ?? responseData;
        } catch (error: unknown) {
            console.error(error);
            throw error;
        }
    }
}