import type { PostagemRequest, PostagemResponse } from "../interfaces/Postagem";
import { validarMetadadosMidia } from "./validarMidia";

export interface MidiaLocalDraft {
    localKey: string;
    id?: string;
    origem: "arquivo" | "url" | "salva";
    file?: File;
    nomeArquivo: string;
    caminhoUrl: string;
    tipoArquivo: string;
    altText: string;
    isCapa: boolean;
    autor: string;
    legenda: string;
    largura?: number;
    altura?: number;
    criadoEm?: string;
    atualizadoEm?: string;
}

// Contrato preparado para persistência unificada (arquivo local e URL externa no R2).
export interface MidiaPayload {
    id?: string;
    caminhoUrl: string;
    nomeArquivo: string;
    tipoArquivo: string;
    altText: string;
    legenda: string;
    autor: string;
    isCapa: boolean;
    largura?: number;
    altura?: number;
}

export interface DadosPostagemHidratados {
    formulario: PostagemRequest;
    slugEditadoManualmente: boolean;
    revisorId: string;
    dataPublicacao: string;
    midias: MidiaLocalDraft[];
    midiaPorIntertitulo: Record<number, string>;
}

export const FORMULARIO_INICIAL: PostagemRequest = {
    titulo: "",
    subtitulo: "",
    chapeu: "",
    slug: "",
    conteudo: "",
    imagemCapa: "",
    foto: "",
    status: "RASCUNHO",
    intertitulos: [],
    editoriaisIds: [],
    usuariosIds: [],
};

export const gerarSlug = (texto: string): string =>
    texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

export const gerarKey = (): string =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const paraDateTimeLocal = (iso?: string): string => {
    if (!iso) return "";
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return "";
    return new Date(data.getTime() - data.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
};

export const formatarDataHora = (iso?: string): string => {
    if (!iso) return "—";
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return "—";
    return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(data);
};

const inferirTipoImagem = (url: string): string => {
    const limpa = url.split("?")[0].split("#")[0].toLowerCase();
    if (limpa.endsWith(".png")) return "image/png";
    if (limpa.endsWith(".webp")) return "image/webp";
    if (limpa.endsWith(".gif")) return "image/gif";
    if (limpa.endsWith(".avif")) return "image/avif";
    return "image/jpeg";
};

const extrairNomeArquivo = (url: string): string => {
    try {
        const segmento = new URL(url).pathname.split("/").filter(Boolean).pop();
        return segmento ? decodeURIComponent(segmento) : "imagem-capa";
    } catch {
        const segmento = url.split("?")[0].split("#")[0].split("/").filter(Boolean).pop();
        return segmento || "imagem-capa";
    }
};

export const hidratarPostagem = (postagem: PostagemResponse): DadosPostagemHidratados => {
    const extrairIds = (lista?: Array<{ id?: string | number | null }>) =>
        (lista ?? []).flatMap((item) =>
            item.id !== undefined && item.id !== null && String(item.id) !== ""
                ? [String(item.id)]
                : [],
        );

    const capaSalva = postagem.imagemCapa ?? postagem.foto ?? "";

    const midias: MidiaLocalDraft[] = (postagem.midias ?? []).map((m, idx) => {
        const raw = m as unknown as Record<string, unknown>;
        const id = raw.id ? String(raw.id) : undefined;
        const caminhoUrl = String(raw.caminhoUrl ?? "");
        const isCapa =
            typeof raw.isCapa === "boolean"
                ? raw.isCapa
                : caminhoUrl !== "" && caminhoUrl === capaSalva;

        return {
            localKey: id ?? `saved-${idx}-${gerarKey()}`,
            id,
            origem: "salva",
            nomeArquivo: String(raw.nomeArquivo ?? ""),
            caminhoUrl,
            tipoArquivo: String(raw.tipoArquivo ?? ""),
            altText: String(raw.altText ?? ""),
            isCapa,
            autor: String(raw.autor ?? ""),
            legenda: String(raw.legenda ?? ""),
            largura: typeof raw.largura === "number" ? raw.largura : undefined,
            altura: typeof raw.altura === "number" ? raw.altura : undefined,
            criadoEm: typeof raw.criadoEm === "string" ? raw.criadoEm : undefined,
            atualizadoEm: typeof raw.atualizadoEm === "string" ? raw.atualizadoEm : undefined,
        };
    });

    // Garante que capa legada (sem registro em postagem.midias) também vire card editável
    // com texto alternativo, legenda e créditos.
    if (midias.length === 0 && capaSalva.trim()) {
        midias.push({
            localKey: `legacy-capa-${gerarKey()}`,
            origem: "salva",
            nomeArquivo: extrairNomeArquivo(capaSalva),
            caminhoUrl: capaSalva,
            tipoArquivo: inferirTipoImagem(capaSalva),
            altText: "",
            isCapa: true,
            autor: "",
            legenda: "",
        });
    }

    const intertitulosOrdenados = [...(postagem.intertitulos ?? [])].sort(
        (a, b) => (a.posicao ?? 0) - (b.posicao ?? 0),
    );

    const intertitulos = intertitulosOrdenados.map(({ titulo, descricao, posicao }, idx) => ({
        titulo: titulo ?? "",
        descricao: descricao ?? "",
        posicao: posicao ?? idx + 1,
    }));

    const midiaPorIntertitulo: Record<number, string> = {};
    intertitulosOrdenados.forEach((item, idx) => {
        const midiaId = (item as unknown as { midiaId?: string | number }).midiaId;
        if (!midiaId) return;
        const encontrada = midias.find((m) => m.id === String(midiaId));
        if (encontrada) midiaPorIntertitulo[idx] = encontrada.localKey;
    });

    const revisorRaw = (postagem as unknown as { revisorId?: string | number }).revisorId;

    return {
        formulario: {
            titulo: postagem.titulo ?? "",
            subtitulo: postagem.subtitulo ?? "",
            chapeu: postagem.chapeu ?? "",
            conteudo: postagem.conteudo ?? "",
            slug: postagem.slug ?? "",
            imagemCapa: capaSalva,
            foto: postagem.foto ?? capaSalva,
            status: postagem.status ?? "RASCUNHO",
            editoriaisIds: extrairIds(postagem.editoriais),
            usuariosIds: extrairIds(postagem.usuarios),
            intertitulos,
        },
        slugEditadoManualmente: Boolean(postagem.slug),
        revisorId: revisorRaw ? String(revisorRaw) : "",
        dataPublicacao: paraDateTimeLocal(postagem.dataPublicacao),
        midias,
        midiaPorIntertitulo,
    };
};

export const validarPostagemForm = (
    formulario: PostagemRequest,
    midias: MidiaLocalDraft[],
    slugFallback?: string,
): string | null => {
    const titulo = formulario.titulo?.trim();
    const slug = gerarSlug(formulario.slug?.trim() || slugFallback?.trim() || titulo || "");
    const intertitulos = formulario.intertitulos ?? [];

    if (!titulo) return "Informe o título da postagem.";
    if (!formulario.subtitulo?.trim()) return "Informe o subtítulo da postagem.";
    if (!slug) return "Informe o slug (URL) da postagem.";
    if (!formulario.conteudo?.trim()) return "Escreva o conteúdo da postagem.";
    if (!formulario.editoriaisIds?.length) return "Selecione pelo menos um editorial.";
    if (!formulario.usuariosIds?.length) return "Selecione pelo menos um autor.";
    if (intertitulos.length === 0) return "Adicione pelo menos um intertítulo.";

    for (const [idx, it] of intertitulos.entries()) {
        if (!it.titulo?.trim()) return `Informe o título do intertítulo #${idx + 1}.`;
        if (!it.descricao?.trim()) return `Informe a descrição do intertítulo #${idx + 1}.`;
        if (it.descricao.length > 255) {
            return `A descrição do intertítulo #${idx + 1} excede 255 caracteres.`;
        }
    }

    // Aplica o mesmo padrão de altText, legenda e créditos para arquivo, URL e salva.
    for (const midia of midias) {
        const resMeta = validarMetadadosMidia(midia);
        if (!resMeta.ok) return resMeta.erro;
    }

    return null;
};

// Compatível com PostagemRequestDTO atual; ao expandir o back-end, incluir
// revisorId, dataPublicacao, midias (MidiaPayload[] com URL final do R2) e intertitulos[].midiaId.
export const montarPayloadPostagem = (
    formulario: PostagemRequest,
    urlCapa: string,
    slugFallback?: string,
): PostagemRequest => {
    const titulo = formulario.titulo?.trim() ?? "";
    return {
        titulo,
        subtitulo: formulario.subtitulo?.trim() ?? "",
        chapeu: formulario.chapeu?.trim(),
        conteudo: formulario.conteudo?.trim() ?? "",
        slug: gerarSlug(formulario.slug?.trim() || slugFallback?.trim() || titulo),
        imagemCapa: urlCapa,
        status: formulario.status || "RASCUNHO",
        editoriaisIds: formulario.editoriaisIds ?? [],
        usuariosIds: formulario.usuariosIds ?? [],
        intertitulos: (formulario.intertitulos ?? []).map((it, idx) => ({
            titulo: it.titulo.trim(),
            descricao: it.descricao.trim(),
            posicao: idx + 1,
        })),
    };
};
