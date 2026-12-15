export interface AutorPostagem {
    id: string;
    nome: string;
    sobrenome?: string;
    email?: string;
    biografia?: string;
    fotoUrl?: string | null;
    cargo?: string;
}