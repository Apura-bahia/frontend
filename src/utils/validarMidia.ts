export const LIMITES_MIDIA = {
    nomeArquivoMax: 255,
    caminhoUrlMax: 500,
    tipoArquivoMax: 100,
    altTextMax: 500,
    legendaMax: 255,
    autorMax: 500,
    tamanhoMaxImagemBytes: 5 * 1024 * 1024, // 5 MB
    tamanhoMaxVideoBytes: 50 * 1024 * 1024, // 50 MB
    timeoutUrlMs: 8000,
} as const;

export const TIPOS_IMAGEM_PERMITIDOS = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
] as const;

export const TIPOS_VIDEO_PERMITIDOS = [
    "video/mp4",
    "video/webm",
] as const;

export type ResultadoValidacaoMidia<T> =
    | { ok: true; dados: T }
    | { ok: false; erro: string };

export interface ArquivoMidiaValidado {
    nomeArquivo: string;
    tipoArquivo: string;
    largura: number;
    altura: number;
}

export interface UrlImagemValidada {
    caminhoUrl: string;
    nomeArquivo: string;
    tipoArquivo: string;
    largura?: number;
    altura?: number;
}

export interface MetadadosMidiaInput {
    nomeArquivo: string;
    tipoArquivo: string;
    altText: string;
    legenda?: string;
    autor?: string;
    isCapa: boolean;
}

const normalizarNomeArquivo = (nome: string, fallback = "imagem"): string => {
    const limpo = nome.trim() || fallback;
    if (limpo.length <= LIMITES_MIDIA.nomeArquivoMax) return limpo;

    const ponto = limpo.lastIndexOf(".");
    if (ponto > 0 && limpo.length - ponto <= 10) {
        const ext = limpo.slice(ponto);
        return `${limpo.slice(0, LIMITES_MIDIA.nomeArquivoMax - ext.length)}${ext}`;
    }

    return limpo.slice(0, LIMITES_MIDIA.nomeArquivoMax);
};

const ehHostLocalOuPrivado = (hostname: string): boolean => {
    const host = hostname.toLowerCase();
    if (
        host === "localhost" ||
        host.endsWith(".localhost") ||
        host === "0.0.0.0" ||
        host === "::1" ||
        host === "[::1]" ||
        host.startsWith("[fe80:") ||
        host.startsWith("[fc") ||
        host.startsWith("[fd")
    ) {
        return true;
    }

    const matchIpv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!matchIpv4) return false;

    const a = Number(matchIpv4[1]);
    const b = Number(matchIpv4[2]);

    return (
        a === 0 ||
        a === 10 ||
        a === 127 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168)
    );
};

const inferirTipoPorExtensao = (nomeArquivo: string): string => {
    const lower = nomeArquivo.toLowerCase();
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".gif")) return "image/gif";
    if (lower.endsWith(".avif")) return "image/avif";
    return "image/*";
};

const lerDimensoesImagem = (
    src: string,
    ehExterna: boolean,
    timeoutMs: number,
): Promise<{ largura: number; altura: number } | null> =>
    new Promise((resolve) => {
        const img = new Image();
        let finalizado = false;

        const finalizar = (resultado: { largura: number; altura: number } | null) => {
            if (finalizado) return;
            finalizado = true;
            window.clearTimeout(timer);
            img.onload = null;
            img.onerror = null;
            resolve(resultado);
        };

        const timer = window.setTimeout(() => {
            img.src = "";
            finalizar(null);
        }, timeoutMs);

        if (ehExterna) {
            img.referrerPolicy = "no-referrer";
        }

        img.onload = () => {
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                finalizar({ largura: img.naturalWidth, altura: img.naturalHeight });
            } else {
                finalizar(null);
            }
        };

        img.onerror = () => finalizar(null);
        img.src = src;
    });

const lerDimensoesVideo = (
    src: string,
    timeoutMs: number,
): Promise<{ largura: number; altura: number } | null> =>
    new Promise((resolve) => {
        const video = document.createElement("video");
        video.preload = "metadata";
        let finalizado = false;

        const finalizar = (resultado: { largura: number; altura: number } | null) => {
            if (finalizado) return;
            finalizado = true;
            window.clearTimeout(timer);
            video.onloadedmetadata = null;
            video.onerror = null;
            resolve(resultado);
        };

        const timer = window.setTimeout(() => {
            video.src = "";
            finalizar(null);
        }, timeoutMs);

        video.onloadedmetadata = () => {
            finalizar({ largura: video.videoWidth, altura: video.videoHeight });
        };

        video.onerror = () => finalizar(null);
        video.src = src;
    });

export const ehUrlHttpValida = (valor: string): boolean => {
    try {
        const url = new URL(valor.trim());
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

export const validarArquivoMidia = async (
    file: File,
    opcoes: { permitirVideo?: boolean } = {},
): Promise<ResultadoValidacaoMidia<ArquivoMidiaValidado>> => {
    const permitirVideo = opcoes.permitirVideo ?? true;

    if (file.size <= 0) {
        return { ok: false, erro: `O arquivo "${file.name}" está vazio.` };
    }

    const tipo = file.type.toLowerCase();

    if (tipo === "image/svg+xml") {
        return {
            ok: false,
            erro: `O arquivo "${file.name}" é SVG (bloqueado por segurança). Use JPG, PNG, WebP, GIF ou AVIF.`,
        };
    }

    const ehImagem = (TIPOS_IMAGEM_PERMITIDOS as readonly string[]).includes(tipo);
    const ehVideo =
        permitirVideo && (TIPOS_VIDEO_PERMITIDOS as readonly string[]).includes(tipo);

    if (!ehImagem && !ehVideo) {
        return {
            ok: false,
            erro: permitirVideo
                ? `Formato não suportado em "${file.name}". Use JPG, PNG, WebP, GIF, AVIF, MP4 ou WebM.`
                : `Formato inválido em "${file.name}". Use apenas imagens JPG, PNG, WebP, GIF ou AVIF.`,
        };
    }

    if (tipo.length > LIMITES_MIDIA.tipoArquivoMax) {
        return {
            ok: false,
            erro: `O tipo MIME de "${file.name}" ultrapassa ${LIMITES_MIDIA.tipoArquivoMax} caracteres.`,
        };
    }

    const limiteBytes = ehImagem
        ? LIMITES_MIDIA.tamanhoMaxImagemBytes
        : LIMITES_MIDIA.tamanhoMaxVideoBytes;

    if (file.size > limiteBytes) {
        const limiteMb = Math.round(limiteBytes / (1024 * 1024));
        return {
            ok: false,
            erro: `O arquivo "${file.name}" excede o limite de ${limiteMb} MB.`,
        };
    }

    const previewUrl = URL.createObjectURL(file);
    try {
        const dimensoes = ehImagem
            ? await lerDimensoesImagem(previewUrl, false, LIMITES_MIDIA.timeoutUrlMs)
            : await lerDimensoesVideo(previewUrl, LIMITES_MIDIA.timeoutUrlMs);

        if (!dimensoes) {
            return {
                ok: false,
                erro: `Não foi possível ler "${file.name}". O arquivo pode estar corrompido ou não ser uma mídia válida.`,
            };
        }

        return {
            ok: true,
            dados: {
                nomeArquivo: normalizarNomeArquivo(file.name, ehImagem ? "imagem" : "video"),
                tipoArquivo: tipo,
                largura: dimensoes.largura,
                altura: dimensoes.altura,
            },
        };
    } finally {
        URL.revokeObjectURL(previewUrl);
    }
};

export const validarUrlImagem = async (
    urlBruta: string,
    opcoes: { verificarCarregamento?: boolean } = {},
): Promise<ResultadoValidacaoMidia<UrlImagemValidada>> => {
    const verificarCarregamento = opcoes.verificarCarregamento ?? true;
    const urlLimpa = urlBruta.trim();

    if (!urlLimpa) {
        return { ok: false, erro: "Informe a URL da imagem." };
    }

    if (urlLimpa.length > LIMITES_MIDIA.caminhoUrlMax) {
        return {
            ok: false,
            erro: `A URL ultrapassa o limite de ${LIMITES_MIDIA.caminhoUrlMax} caracteres do banco.`,
        };
    }

    if (!ehUrlHttpValida(urlLimpa)) {
        return {
            ok: false,
            erro: "Informe uma URL válida iniciando com http:// ou https://.",
        };
    }

    const parsed = new URL(urlLimpa);
    // Pré-validação no cliente; a proteção real contra SSRF fica no back-end ao espelhar no R2.
    if (ehHostLocalOuPrivado(parsed.hostname)) {
        return {
            ok: false,
            erro: "URLs locais ou de rede interna não são permitidas.",
        };
    }

    let nomeBruto = "imagem-externa";
    const segmento = parsed.pathname.split("/").filter(Boolean).pop();
    if (segmento) {
        try {
            nomeBruto = decodeURIComponent(segmento);
        } catch {
            nomeBruto = segmento;
        }
    }

    const nomeArquivo = normalizarNomeArquivo(nomeBruto, "imagem-externa");
    const tipoArquivo = inferirTipoPorExtensao(nomeArquivo);

    if (!verificarCarregamento) {
        return {
            ok: true,
            dados: { caminhoUrl: urlLimpa, nomeArquivo, tipoArquivo },
        };
    }

    const dimensoes = await lerDimensoesImagem(
        urlLimpa,
        true,
        LIMITES_MIDIA.timeoutUrlMs,
    );

    if (!dimensoes) {
        return {
            ok: false,
            erro: "Não foi possível carregar a imagem dessa URL (link quebrado, não é imagem ou bloqueio externo). Tente baixar o arquivo e enviar.",
        };
    }

    return {
        ok: true,
        dados: {
            caminhoUrl: urlLimpa,
            nomeArquivo,
            tipoArquivo,
            largura: dimensoes.largura,
            altura: dimensoes.altura,
        },
    };
};

export const validarMetadadosMidia = (
    midia: MetadadosMidiaInput,
): ResultadoValidacaoMidia<null> => {
    if (midia.isCapa && midia.tipoArquivo.startsWith("video/")) {
        return {
            ok: false,
            erro: `O vídeo "${midia.nomeArquivo}" não pode ser usado como imagem de capa.`,
        };
    }

    const alt = midia.altText.trim();
    if (!alt) {
        return {
            ok: false,
            erro: `Preencha o texto alternativo (alt_text) da mídia "${midia.nomeArquivo}".`,
        };
    }
    if (alt.length > LIMITES_MIDIA.altTextMax) {
        return {
            ok: false,
            erro: `O alt_text da mídia "${midia.nomeArquivo}" excede ${LIMITES_MIDIA.altTextMax} caracteres.`,
        };
    }

    if (midia.legenda && midia.legenda.trim().length > LIMITES_MIDIA.legendaMax) {
        return {
            ok: false,
            erro: `A legenda da mídia "${midia.nomeArquivo}" excede ${LIMITES_MIDIA.legendaMax} caracteres.`,
        };
    }

    if (midia.autor && midia.autor.trim().length > LIMITES_MIDIA.autorMax) {
        return {
            ok: false,
            erro: `O autor/crédito da mídia "${midia.nomeArquivo}" excede ${LIMITES_MIDIA.autorMax} caracteres.`,
        };
    }

    return { ok: true, dados: null };
};
