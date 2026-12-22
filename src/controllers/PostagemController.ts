import { API_ENDPOINTS } from "../config/api";
import type { PostagemRequest, PostagemResponse, Status } from "../interfaces/Postagem";

export class PostagemController {
    public static async getPostagens(signal?: AbortSignal): Promise<PostagemResponse[]> {
        const resposta: Response = await fetch(API_ENDPOINTS.articles, { signal });

        if (!resposta.ok) {
            throw new Error(`Erro ao buscar postagens: ${resposta.status}`);
        }

        if (resposta.status === 204) {
            return [];
        }

        const dados = (await resposta.json()) as
            | PostagemResponse[]
            | { data?: PostagemResponse[] }
            | null;

        if (Array.isArray(dados)) {
            return dados;
        }

        return dados?.data ?? [];
    }

    public static async criarPostagem(
        postagem: PostagemRequest,
        signal?: AbortSignal,
    ): Promise<PostagemResponse> {
        const resposta: Response = await fetch(API_ENDPOINTS.articles, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(postagem),
            signal,
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new Error(erro || `Erro ao cadastrar postagem: ${resposta.status}`);
        }

        const texto = await resposta.text();
        if (!texto) {
            return {};
        }

        const dados = JSON.parse(texto) as
            | (PostagemResponse & { data?: PostagemResponse })
            | null;

        return dados?.data ?? dados ?? {};
    }

    public static async atualizarPostagem(
        id: string | number,
        postagem: PostagemRequest,
    ): Promise<PostagemResponse> {
        const resposta = await fetch(API_ENDPOINTS.articlePorId(id), {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(postagem),
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new Error(erro || `Erro ao atualizar postagem (${resposta.status}).`);
        }

        const texto = await resposta.text();
        return texto ? (JSON.parse(texto) as PostagemResponse) : ({} as PostagemResponse);
    }

    public static async alterarStatus(
        id: string | number,
        status: Status,
    ): Promise<void> {
        const resposta = await fetch(API_ENDPOINTS.articleStatus(id), {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new Error(erro || `Erro ao alterar status (${resposta.status}).`);
        }
    }

}
