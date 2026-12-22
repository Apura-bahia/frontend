import type { Status } from "./Postagem";

export interface MidiaDraft {
    localKey: string;          // UUID real se já salva, ou tempId local antes do upload
    id?: string;               // Preenchido apenas quando já existe no banco
    file?: File;               // Arquivo novo pendente de upload
    nomeArquivo: string;
    caminhoUrl: string;        // URL remota (ou blob URL de preview até enviar)
    tipoArquivo: string;
    altText: string;           // NOT NULL em MidiaModel
    isCapa: boolean;           // NOT NULL em MidiaModel (apenas 1 true por postagem)
    autor: string;             // Crédito da mídia
    legenda: string;
    largura?: number;          // Lido automaticamente no navegador
    altura?: number;           // Lido automaticamente no navegador
    criadoEm?: string;
    atualizadoEm?: string;
}

export interface IntertituloDraft {
    localKey: string;
    id?: string;
    titulo: string;            // NOT NULL, VARCHAR(255)
    descricao: string;         // NOT NULL, VARCHAR(255)
    posicao: number;
    midiaKey?: string;         // Referencia MidiaDraft.localKey (vira midiaId no envio)
}

export interface PostagemFormState {
    titulo: string;
    subtitulo: string;
    chapeu: string;
    slug: string;
    conteudo: string;
    status: Status;
    revisorId: string;         // postagem.revisor_id (opcional)
    dataPublicacao: string;    // formato "YYYY-MM-DDTHH:mm" para datetime-local
    editoriaisIds: string[];   // editorial_postagem
    usuariosIds: string[];     // autor_postagem
    midias: MidiaDraft[];      // midia (1:N)
    intertitulos: IntertituloDraft[]; // intertitulo_postagem (1:N)
}
