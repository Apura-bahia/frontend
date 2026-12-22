import { API_ENDPOINTS } from "../config/api";
import type {
    AtualizarUsuarioRequest,
    Usuario,
    UsuarioRequest,
} from "../interfaces/Usuario";
import { MidiaController } from "./MidiaController";

export class UsuarioRequestError extends Error {
    public readonly status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "UsuarioRequestError";
        this.status = status;
    }
}

export class UsuarioController {
    public static async listar(signal?: AbortSignal): Promise<Usuario[]> {
        const resposta = await fetch(API_ENDPOINTS.usuarios, {
            credentials: "include",
            signal,
        });

        if (!resposta.ok) {
            throw new UsuarioRequestError(
                `Erro ao listar usuários (${resposta.status}).`,
                resposta.status,
            );
        }

        const dados = (await resposta.json()) as Usuario[] | { data?: Usuario[] } | null;
        if (Array.isArray(dados)) return dados;
        return dados?.data ?? [];
    }

    public static async uploadFoto(arquivo: File): Promise<string> {
        return MidiaController.enviarArquivo(arquivo);
    }

    public static async cadastrar(dto: UsuarioRequest): Promise<Usuario> {
        const resposta = await fetch(API_ENDPOINTS.usuarios, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dto),
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new UsuarioRequestError(
                erro || `Não foi possível cadastrar o usuário (${resposta.status}).`,
                resposta.status,
            );
        }

        const texto = await resposta.text();
        return texto ? (JSON.parse(texto) as Usuario) : ({} as Usuario);
    }

    public static async atualizar(
        id: string | number,
        payload: AtualizarUsuarioRequest,
    ): Promise<Usuario> {
        const resposta = await fetch(API_ENDPOINTS.usuarioPorId(id), {
            method: "PUT",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new UsuarioRequestError(
                erro || `Não foi possível atualizar o perfil (${resposta.status}).`,
                resposta.status,
            );
        }

        const texto = await resposta.text();
        return texto ? (JSON.parse(texto) as Usuario) : ({} as Usuario);
    }
}

export default UsuarioController;
