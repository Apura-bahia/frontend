// src/interfaces/Auth.ts
import type { UsuarioSelect } from "./Usuario";

export interface AuthenticatedUser {
    id?: string | number;
    nome?: string;
    sobrenome?: string;
    email?: string;
    biografia?: string;
    fotoUrl?: string;
    cargo?: string;
    totalUsuario?: number;
    totalPostagem?: number;
    totalMidia?: number;
    autores?: UsuarioSelect[];
}

export interface SessionResponse {
    user?: AuthenticatedUser;
}
