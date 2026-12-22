// src/interfaces/Usuario.ts
export interface Usuario {
    id: string | number;
    nome: string;
    sobrenome?: string;
    email?: string;
    biografia?: string;
    fotoUrl?: string;
    ativo?: boolean;
    cargo?: string;
    especialidade?: string;
    artigosPublicados?: number;
    seguidores?: number;
    avatarUrl?: string;
}

export interface UsuarioSelect {
    id: string | number;
    nome: string;
}

export interface AtualizarUsuarioRequest {
    nome: string;
    sobrenome?: string;
    email: string;
    biografia?: string;
    fotoUrl?: string;
    senha?: string;
}

export interface UsuarioRequest {
    nome: string;
    sobrenome?: string;
    email: string;
    senha: string;
    biografia?: string;
    fotoUrl?: string;
    cargo?: string;
    ativo?: boolean;
}

