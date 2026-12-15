export interface Midia {
    id: string;
    nomeArquivo: string;
    caminhoUrl: string;
    tipoArquivo: string;
    altText: string;
    autor?: string;
    legenda?: string;
    altura?: number;
    largura?: number;
    isCapa?: boolean;
    posicao?: number;
}