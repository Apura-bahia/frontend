import { API_BASE_URL, API_ENDPOINTS } from "../config/api";
import type { Usuario, UsuarioCadastroRequest } from "../interfaces/Usuario";

export class UsuarioRequestError extends Error {
    public readonly status: number;

    constructor(message: string, status = 0) {
        super(message);
        this.name = "UsuarioRequestError";
        this.status = status;
    }
}

export class UsuarioController {
    public static async uploadFoto(arquivo: File, signal?: AbortSignal): Promise<string> {
        const formData = new FormData();
        formData.append("file", arquivo);

        let resposta: Response;
        try {
            resposta = await fetch(API_ENDPOINTS.usuarios, {
                method: "POST",
                body: formData,
                credentials: "include",
                signal,
            });
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") {
                throw error;
            }
            throw new UsuarioRequestError("Não foi possível enviar a foto para o servidor.");
        }

        if (!resposta.ok) {
            throw new UsuarioRequestError(
                `Falha ao enviar a foto (${resposta.status}).`,
                resposta.status,
            );
        }

        const dados = (await resposta.json()) as { filename?: string; url?: string };
        // Confirme com o back-end se o JSON devolve `url` pública pronta ou apenas `filename`.
        if (dados.url) return dados.url;
        if (dados.filename) return `${API_BASE_URL}/assets/${dados.filename}`;

        throw new UsuarioRequestError("Resposta inesperada do upload de imagem.");
    }

    public static async cadastrar(
        dto: UsuarioCadastroRequest,
        signal?: AbortSignal,
    ): Promise<Usuario> {
        let resposta: Response;
        try {
            resposta = await fetch(API_ENDPOINTS.usuarios, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(dto),
                signal,
            });
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") {
                throw error;
            }
            throw new UsuarioRequestError("Não foi possível conectar ao servidor.");
        }

        if (!resposta.ok) {
            throw new UsuarioRequestError(
                `Não foi possível cadastrar o usuário (${resposta.status}).`,
                resposta.status,
            );
        }

        return (await resposta.json()) as Usuario;
    }
}
