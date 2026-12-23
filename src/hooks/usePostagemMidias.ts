import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import {
    MidiaController,
    type MidiaMetadadosPayload,
} from "../controllers/MidiaController";
import type { MidiaLocalDraft } from "../utils/postagemForm";
import { LIMITES_MIDIA } from "../utils/validarMidia";

export type OrigemValidacaoMidia = "arquivo" | "url" | null;

type UsePostagemMidiasOptions = {
    onErro: (mensagem: string) => void;
    onLimparMensagens: () => void;
    onCapaRemovida: () => void;
};

type DimensoesMidia = {
    largura?: number;
    altura?: number;
};

const EH_UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TAMANHO_MAXIMO_BYTES = 10 * 1024 * 1024; // 10 MB (igual ao application.properties)

// Alinhado com o R2StorageService.java (evita erro 500/400 no upload de arquivo)
const TIPOS_IMAGEM_SUPORTADOS = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
]);

const TIMEOUT_LEITURA_MS = 10000;

function gerarLocalKey(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function extrairNomeDaUrl(url: string): string {
    try {
        const pathname = new URL(url).pathname;
        const segmento = pathname.split("/").filter(Boolean).pop();
        return segmento ? decodeURIComponent(segmento) : "midia-externa";
    } catch {
        return "midia-externa";
    }
}

function lerDimensoesImagem(src: string, ehUrlExterna: boolean): Promise<DimensoesMidia> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const timer = window.setTimeout(() => {
            limpar();
            reject(new Error("Tempo esgotado ao carregar a imagem."));
        }, TIMEOUT_LEITURA_MS);

        const limpar = () => {
            window.clearTimeout(timer);
            img.onload = null;
            img.onerror = null;
        };

        if (ehUrlExterna) {
            img.referrerPolicy = "no-referrer";
        }

        img.onload = () => {
            const dimensoes: DimensoesMidia = {
                largura: img.naturalWidth || undefined,
                altura: img.naturalHeight || undefined,
            };
            limpar();
            resolve(dimensoes);
        };

        img.onerror = () => {
            limpar();
            reject(new Error("Não foi possível carregar a imagem."));
        };

        img.src = src;
    });
}

function lerDimensoesVideo(src: string): Promise<DimensoesMidia> {
    return new Promise((resolve, reject) => {
        const video = document.createElement("video");
        video.preload = "metadata";

        const timer = window.setTimeout(() => {
            limpar();
            reject(new Error("Tempo esgotado ao ler os metadados do vídeo."));
        }, TIMEOUT_LEITURA_MS);

        const limpar = () => {
            window.clearTimeout(timer);
            video.onloadedmetadata = null;
            video.onerror = null;
            video.removeAttribute("src");
            video.load();
        };

        video.onloadedmetadata = () => {
            const dimensoes: DimensoesMidia = {
                largura: video.videoWidth || undefined,
                altura: video.videoHeight || undefined,
            };
            limpar();
            resolve(dimensoes);
        };

        video.onerror = () => {
            limpar();
            reject(new Error("Não foi possível ler o arquivo de vídeo."));
        };

        video.src = src;
    });
}

function validarArquivo(file: File): string | null {
    if (!TIPOS_IMAGEM_SUPORTADOS.has(file.type.toLowerCase())) {
        return `Formato não suportado para "${file.name}". Use JPG, PNG, WEBP ou GIF.`;
    }
    if (file.size === 0) {
        return `O arquivo "${file.name}" está vazio.`;
    }
    if (file.size > TAMANHO_MAXIMO_BYTES) {
        return `O arquivo "${file.name}" excede o limite de 10 MB.`;
    }
    return null;
}

function validarUrlImagem(urlRaw: string): string | null {
    if (!urlRaw) return "Cole a URL da imagem antes de adicionar.";
    if (urlRaw.length > LIMITES_MIDIA.caminhoUrlMax) {
        return `A URL excede o limite de ${LIMITES_MIDIA.caminhoUrlMax} caracteres.`;
    }
    try {
        const parsed = new URL(urlRaw);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return "A URL deve começar com http:// ou https://.";
        }
        return null;
    } catch {
        return "Informe uma URL válida.";
    }
}

export function usePostagemMidias({
    onErro,
    onLimparMensagens,
    onCapaRemovida,
}: UsePostagemMidiasOptions) {
    const [midias, setMidias] = useState<MidiaLocalDraft[]>([]);
    const [urlMidiaInput, setUrlMidiaInput] = useState("");
    const [validandoMidia, setValidandoMidia] = useState(false);
    const [origemValidacao, setOrigemValidacao] =
        useState<OrigemValidacaoMidia>(null);
    const [midiaPorIntertitulo, setMidiaPorIntertitulo] = useState<
        Record<number, string>
    >({});

    const inputMidiasRef = useRef<HTMLInputElement | null>(null);
    const blobUrlsRef = useRef<Set<string>>(new Set());

    const revogarBlobUrl = useCallback((url: string) => {
        if (url.startsWith("blob:") && blobUrlsRef.current.has(url)) {
            URL.revokeObjectURL(url);
            blobUrlsRef.current.delete(url);
        }
    }, []);

    const revogarTodasBlobUrls = useCallback(() => {
        blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        blobUrlsRef.current.clear();
    }, []);

    useEffect(() => {
        return () => {
            revogarTodasBlobUrls();
        };
    }, [revogarTodasBlobUrls]);

    const hidratar = useCallback(
        (
            novasMidias: MidiaLocalDraft[],
            novoMapaIntertitulos: Record<number, string> = {},
        ) => {
            revogarTodasBlobUrls();
            setMidias(novasMidias);
            setMidiaPorIntertitulo(novoMapaIntertitulos);
            setUrlMidiaInput("");
            setValidandoMidia(false);
            setOrigemValidacao(null);
            if (inputMidiasRef.current) {
                inputMidiasRef.current.value = "";
            }
        },
        [revogarTodasBlobUrls],
    );

    const limpar = useCallback(() => {
        revogarTodasBlobUrls();
        setMidias([]);
        setMidiaPorIntertitulo({});
        setUrlMidiaInput("");
        setValidandoMidia(false);
        setOrigemValidacao(null);
        if (inputMidiasRef.current) {
            inputMidiasRef.current.value = "";
        }
    }, [revogarTodasBlobUrls]);

    const adicionarArquivos = useCallback(
        async (event: ChangeEvent<HTMLInputElement>) => {
            const arquivos = Array.from(event.target.files ?? []);
            if (arquivos.length === 0) return;

            onLimparMensagens();
            setValidandoMidia(true);
            setOrigemValidacao("arquivo");

            const novas: MidiaLocalDraft[] = [];
            const erros: string[] = [];

            try {
                for (const file of arquivos) {
                    const erroArquivo = validarArquivo(file);
                    if (erroArquivo) {
                        erros.push(erroArquivo);
                        continue;
                    }

                    const blobUrl = URL.createObjectURL(file);
                    blobUrlsRef.current.add(blobUrl);

                    try {
                        const ehVideo = file.type.startsWith("video/");
                        const { largura, altura } = ehVideo
                            ? await lerDimensoesVideo(blobUrl)
                            : await lerDimensoesImagem(blobUrl, false);

                        novas.push({
                            localKey: gerarLocalKey(),
                            nomeArquivo: file.name,
                            caminhoUrl: blobUrl,
                            tipoArquivo: file.type,
                            altText: "",
                            autor: "",
                            legenda: "",
                            largura,
                            altura,
                            isCapa: false,
                            origem: "arquivo",
                            file,
                        });
                    } catch (err) {
                        revogarBlobUrl(blobUrl);
                        erros.push(
                            err instanceof Error
                                ? `${file.name}:${err.message}`
                                : `Não foi possível ler "${file.name}".`,
                        );
                    }
                }

                if (novas.length > 0) {
                    setMidias((atuais) => {
                        const jaTemCapa = atuais.some((m) => m.isCapa);
                        if (!jaTemCapa) {
                            const primeiraImagem = novas.find(
                                (m) => !m.tipoArquivo.startsWith("video/"),
                            );
                            if (primeiraImagem) {
                                primeiraImagem.isCapa = true;
                            }
                        }
                        return [...atuais, ...novas];
                    });
                }

                if (erros.length > 0) {
                    onErro(erros.join(" "));
                }
            } finally {
                setValidandoMidia(false);
                setOrigemValidacao(null);
                if (inputMidiasRef.current) {
                    inputMidiasRef.current.value = "";
                }
            }
        },
        [onErro, onLimparMensagens, revogarBlobUrl],
    );

    const adicionarPorUrl = useCallback(async () => {
        const urlLimpa = urlMidiaInput.trim();
        const erroUrl = validarUrlImagem(urlLimpa);
        if (erroUrl) {
            onErro(erroUrl);
            return;
        }

        onLimparMensagens();
        setValidandoMidia(true);
        setOrigemValidacao("url");

        try {
            const { largura, altura } = await lerDimensoesImagem(urlLimpa, true);
            const nova: MidiaLocalDraft = {
                localKey: gerarLocalKey(),
                nomeArquivo: extrairNomeDaUrl(urlLimpa),
                caminhoUrl: urlLimpa,
                tipoArquivo: "image/jpeg",
                altText: "",
                autor: "",
                legenda: "",
                largura,
                altura,
                isCapa: false,
                origem: "url",
            };

            setMidias((atuais) => {
                const jaTemCapa = atuais.some((m) => m.isCapa);
                return [...atuais, jaTemCapa ? nova : { ...nova, isCapa: true }];
            });
            setUrlMidiaInput("");
        } catch (err) {
            onErro(
                err instanceof Error
                    ? err.message
                    : "Não foi possível carregar a imagem da URL informada.",
            );
        } finally {
            setValidandoMidia(false);
            setOrigemValidacao(null);
        }
    }, [urlMidiaInput, onErro, onLimparMensagens]);

    const atualizarMidia = useCallback(
        <K extends keyof MidiaLocalDraft>(
            localKey: string,
            campo: K,
            valor: MidiaLocalDraft[K],
        ) => {
            setMidias((atuais) =>
                atuais.map((m) =>
                    m.localKey === localKey ? { ...m, [campo]: valor } : m,
                ),
            );
            onLimparMensagens();
        },
        [onLimparMensagens],
    );

    const definirCapa = useCallback(
        (localKey: string) => {
            setMidias((atuais) => {
                const alvo = atuais.find((m) => m.localKey === localKey);
                if (!alvo || alvo.tipoArquivo.startsWith("video/")) {
                    return atuais;
                }
                return atuais.map((m) => ({
                    ...m,
                    isCapa: m.localKey === localKey,
                }));
            });
            onLimparMensagens();
        },
        [onLimparMensagens],
    );

    const removerMidia = useCallback(
        (localKey: string) => {
            const removida = midias.find((m) => m.localKey === localKey);
            if (!removida) return;

            revogarBlobUrl(removida.caminhoUrl);

            const restantes = midias.filter((m) => m.localKey !== localKey);
            let precisaLimparCapaNoForm = false;

            if (removida.isCapa) {
                const proximaImagem = restantes.find(
                    (m) => !m.tipoArquivo.startsWith("video/"),
                );
                if (proximaImagem) {
                    const proximaKey = proximaImagem.localKey;
                    setMidias(
                        restantes.map((m) => ({
                            ...m,
                            isCapa: m.localKey === proximaKey,
                        })),
                    );
                } else {
                    setMidias(restantes);
                    precisaLimparCapaNoForm = true;
                }
            } else {
                setMidias(restantes);
            }

            setMidiaPorIntertitulo((atual) => {
                const proximo: Record<number, string> = {};
                for (const [idx, key] of Object.entries(atual)) {
                    if (key !== localKey) {
                        proximo[Number(idx)] = key;
                    }
                }
                return proximo;
            });

            if (precisaLimparCapaNoForm) {
                onCapaRemovida();
            }
            onLimparMensagens();
        },
        [midias, onCapaRemovida, onLimparMensagens, revogarBlobUrl],
    );

    const vincularIntertitulo = useCallback(
        (index: number, localKey: string) => {
            setMidiaPorIntertitulo((atual) => {
                const proximo = { ...atual };
                if (!localKey) {
                    delete proximo[index];
                } else {
                    proximo[index] = localKey;
                }
                return proximo;
            });
            onLimparMensagens();
        },
        [onLimparMensagens],
    );

    const enviarEObterCapa = useCallback(
        async (capaAtualFallback = ""): Promise<string> => {
            let urlCapa = capaAtualFallback.trim();

            for (let i = 0; i < midias.length; i++) {
                const midia = midias[i];
                const metadados: MidiaMetadadosPayload = {
                    altText: midia.altText,
                    autor: midia.autor,
                    legenda: midia.legenda,
                    largura: midia.largura ?? undefined,
                    altura: midia.altura ?? undefined,
                    posicao: i + 1,
                };

                let urlFinal = midia.caminhoUrl;

                if (midia.file) {
                    urlFinal = await MidiaController.enviarArquivo(
                        midia.file,
                        metadados,
                    );
                } else if (midia.id && EH_UUID.test(midia.id)) {
                    const atualizada = await MidiaController.atualizarMetadados(
                        midia.id,
                        metadados,
                    );
                    urlFinal = atualizada.caminhoUrl || urlFinal;
                }

                if (midia.isCapa) {
                    urlCapa = urlFinal;
                }
            }

            return urlCapa;
        },
        [midias],
    );

    return {
        midias,
        urlMidiaInput,
        setUrlMidiaInput,
        validandoMidia,
        origemValidacao,
        midiaPorIntertitulo,
        inputMidiasRef,
        hidratar,
        limpar,
        adicionarArquivos,
        adicionarPorUrl,
        atualizarMidia,
        definirCapa,
        removerMidia,
        vincularIntertitulo,
        enviarEObterCapa,
    };
}
