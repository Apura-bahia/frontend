import type { AutorPostagem } from "./AutorPostagem";
import type { Editorial } from "./Editorial";
import type { Intertitulo } from "./Intertitulo";
import type { Midia } from "./Midia";

export default interface Postagem {
    id?: string;
    titulo?: string;
    slug?: string;
    subtitulo?: string;
    chapeu?: string;
    conteudo?: string;
    categoria?: Categoria;
    dataCriacao?: string;
    dataEdicao?: string;
    dataPublicacao?: string;
    imagemDestaque?: string;
    imagemCapa?: string;
    videoUrl?: string;
    autorId?: string | number;
    status?: Status;
    authorName?: string;
    intertitulos?: Intertitulo[];
    editoriais?: Editorial[];
    usuarios?: AutorPostagem[];
    midias?: Midia[];
}

export interface PostagemRequest {
    titulo?: string;
    subtitulo?: string;
    chapeu?: string;
    conteudo?: string;
    slug?: string;
    imagemCapa?: string;
    categoria?: Categoria;
    autorId?: string | number;
    status?: Status;
    foto?: string;
    video?: string;
    intertitulos?: Omit<Intertitulo, "id">[];
    editoriaisIds?: string[];
    usuariosIds?: string[];
}

export interface PostagemResponse extends Postagem {
    foto?: string;
    video?: string;
    nomeAutor?: string;
}

export const CATEGORIAS = ["POLITICA", "ECONOMIA", "ESPORTES", "ENTRETENIMENTO", "GERAL", "MUNICIPIOS"] as const;
export type Categoria = typeof CATEGORIAS[number];

export const STATUS_OPCOES = ["RASCUNHO", "REVISAO", "EDITADO", "POSTADA", "PUBLICADA"] as const;
export type Status = typeof STATUS_OPCOES[number];