import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { MidiaController } from "../controllers/MidiaController";
import { gerarKey, type MidiaLocalDraft } from "../utils/postagemForm";
import {
    ehUrlHttpValida,
    LIMITES_MIDIA,
    validarArquivoMidia,
    validarUrlImagem,
} from "../utils/validarMidia";

export type OrigemValidacaoMidia = "arquivo" | "url" | null;

type Options = {
    onErro: (mensagem: string) => void;
    onLimparMensagens: () => void;
    onCapaRemovida: () => void;
};

type NovoRascunhoInput = {
    origem: "arquivo" | "url";
    file?: File;
    nomeArquivo: string;
    caminhoUrl: string;
    tipoArquivo: string;
    largura?: number;
    altura?: number;
};

const TIMEOUT_CARREGAMENTO_MS = 10000;

const carregarDimensoesImagem = (
    url: string,
): Promise<{ largura: number; altura: number }> =>
    new Promise((resolve, reject) => {
        const img = new Image();
        let finalizado = false;

        const concluir = (fn: () => void) => {
            if (finalizado) return;
            finalizado = true;
            window.clearTimeout(timer);
            img.onload = null;
            img.onerror = null;
            fn();
        };

        const timer = window.setTimeout(() => {
            concluir(() =>
                reject(new Error("Tempo esgotado ao carregar a imagem da URL informada.")),
            );
        }, TIMEOUT_CARREGAMENTO_MS);

        // Definir referrerPolicy antes de src para evitar bloqueio de hotlink em portais.
        img.referrerPolicy = "no-referrer";
        img.onload = () => {
            if (!img.naturalWidth || !img.naturalHeight) {
                concluir(() =>
                    reject(new Error("A URL informada não retornou uma imagem válida.")),
                );
                return;
            }
            concluir(() =>
                resolve({ largura: img.naturalWidth, altura: img.naturalHeight }),
            );
        };
        img.onerror = () => {
            concluir(() =>
                reject(new Error("Não foi possível carregar a imagem a partir dessa URL.")),
            );
        };
        img.src = url;
    });

// Função única para montar o rascunho de mídia com alt_text, legenda e créditos
// tanto para upload de arquivo quanto para URL da internet.
const criarRascunhoMidia = (dados: NovoRascunhoInput): MidiaLocalDraft => ({
    localKey: gerarKey(),
    origem: dados.origem,
    file: dados.file,
    nomeArquivo: dados.nomeArquivo,
    caminhoUrl: dados.caminhoUrl,
    tipoArquivo: dados.tipoArquivo,
    altText: "",
    isCapa: false,
    autor: "",
    legenda: "",
    largura: dados.largura,
    altura: dados.altura,
});

export const usePostagemMidias = ({ onErro, onLimparMensagens, onCapaRemovida }: Options) => {
    const [midias, setMidias] = useState<MidiaLocalDraft[]>([]);
    const [urlMidiaInput, setUrlMidiaInput] = useState("");
    const [origemValidacao, setOrigemValidacao] = useState<OrigemValidacaoMidia>(null);
    const [midiaPorIntertitulo, setMidiaPorIntertitulo] = useState<Record<number, string>>({});
    const inputMidiasRef = useRef<HTMLInputElement>(null);
    const blobUrlsRef = useRef<string[]>([]);
    const requisicaoIdRef = useRef(0);

    const validandoMidia = origemValidacao !== null;

    const revogarBlobUrls = useCallback(() => {
        blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        blobUrlsRef.current = [];
    }, []);

    const limparInput = useCallback(() => {
        if (inputMidiasRef.current) inputMidiasRef.current.value = "";
    }, []);

    useEffect(() => revogarBlobUrls, [revogarBlobUrls]);

    // Função única para inserir rascunhos (arquivo ou URL) e definir capa automaticamente.
    const registrarMidias = useCallback((entradas: NovoRascunhoInput[]) => {
        if (entradas.length === 0) return;

        const novas = entradas.map(criarRascunhoMidia);
        setMidias((atuais) => {
            const urlsExistentes = new Set(atuais.map((m) => m.caminhoUrl));
            let definiuCapa = atuais.some((m) => m.isCapa);

            const preparadas = novas
                .filter((m) => {
                    if (urlsExistentes.has(m.caminhoUrl)) return false;
                    urlsExistentes.add(m.caminhoUrl);
                    return true;
                })
                .map((m) => {
                    if (!definiuCapa && m.tipoArquivo.startsWith("image/")) {
                        definiuCapa = true;
                        return { ...m, isCapa: true };
                    }
                    return m;
                });

            return preparadas.length > 0 ? [...atuais, ...preparadas] : atuais;
        });
    }, []);

    const hidratar = useCallback(
        (novasMidias: MidiaLocalDraft[], novoMapa: Record<number, string>) => {
            requisicaoIdRef.current += 1;
            revogarBlobUrls();
            limparInput();
            setUrlMidiaInput("");
            setOrigemValidacao(null);
            setMidias(novasMidias);
            setMidiaPorIntertitulo(novoMapa);
        },
        [revogarBlobUrls, limparInput],
    );

    const limpar = useCallback(() => {
        hidratar([], {});
    }, [hidratar]);

    const adicionarArquivos = async (event: ChangeEvent<HTMLInputElement>) => {
        const arquivos = Array.from(event.target.files ?? []);
        if (arquivos.length === 0 || validandoMidia) return;

        const reqId = ++requisicaoIdRef.current;
        setOrigemValidacao("arquivo");
        onLimparMensagens();

        try {
            const novas: NovoRascunhoInput[] = [];
            const erros: string[] = [];

            for (const file of arquivos) {
                const res = await validarArquivoMidia(file, { permitirVideo: true });
                if (reqId !== requisicaoIdRef.current) return;
                if (!res.ok) {
                    erros.push(res.erro);
                    continue;
                }
                const previewUrl = URL.createObjectURL(file);
                blobUrlsRef.current.push(previewUrl);
                novas.push({
                    origem: "arquivo",
                    file,
                    nomeArquivo: res.dados.nomeArquivo,
                    caminhoUrl: previewUrl,
                    tipoArquivo: res.dados.tipoArquivo,
                    largura: res.dados.largura,
                    altura: res.dados.altura,
                });
            }

            registrarMidias(novas);
            if (erros.length > 0) onErro(erros.join(" "));
        } finally {
            if (reqId === requisicaoIdRef.current) {
                setOrigemValidacao(null);
                limparInput();
            }
        }
    };

    const adicionarPorUrl = async () => {
        if (validandoMidia) return;

        const urlDigitada = urlMidiaInput.trim();
        if (!urlDigitada) {
            onErro("Informe a URL da imagem.");
            return;
        }
        if (midias.some((m) => m.caminhoUrl === urlDigitada)) {
            onErro("Essa URL de imagem já foi adicionada.");
            return;
        }

        const reqId = ++requisicaoIdRef.current;
        setOrigemValidacao("url");
        onLimparMensagens();

        try {
            const res = await validarUrlImagem(urlDigitada);
            if (reqId !== requisicaoIdRef.current) return;
            if (!res.ok) {
                onErro(res.erro);
                return;
            }

            const urlNormalizada = res.dados.caminhoUrl;
            if (midias.some((m) => m.caminhoUrl === urlNormalizada)) {
                onErro("Essa URL de imagem já foi adicionada.");
                return;
            }

            // Garante que a imagem terminou de carregar antes de montar o MidiaCard
            // com as caixas de texto alternativo, legenda e autor/créditos.
            let largura = res.dados.largura;
            let altura = res.dados.altura;
            if (!largura || !altura) {
                const dimensoes = await carregarDimensoesImagem(urlNormalizada);
                if (reqId !== requisicaoIdRef.current) return;
                largura = dimensoes.largura;
                altura = dimensoes.altura;
            }

            registrarMidias([
                {
                    origem: "url",
                    nomeArquivo: res.dados.nomeArquivo,
                    caminhoUrl: urlNormalizada,
                    tipoArquivo: res.dados.tipoArquivo,
                    largura,
                    altura,
                },
            ]);
            setUrlMidiaInput("");
        } catch (error: unknown) {
            if (reqId !== requisicaoIdRef.current) return;
            onErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível carregar a imagem a partir dessa URL.",
            );
        } finally {
            if (reqId === requisicaoIdRef.current) {
                setOrigemValidacao(null);
            }
        }
    };

    const atualizarMidia = <K extends keyof MidiaLocalDraft>(
        localKey: string,
        campo: K,
        valor: MidiaLocalDraft[K],
    ) => {
        setMidias((atuais) =>
            atuais.map((m) => (m.localKey === localKey ? { ...m, [campo]: valor } : m)),
        );
        onLimparMensagens();
    };

    const definirCapa = (localKey: string) => {
        setMidias((atuais) => atuais.map((m) => ({ ...m, isCapa: m.localKey === localKey })));
        onLimparMensagens();
    };

    const removerMidia = (localKey: string) => {
        const removida = midias.find((m) => m.localKey === localKey);
        if (!removida) return;

        if (removida.file && removida.caminhoUrl.startsWith("blob:")) {
            URL.revokeObjectURL(removida.caminhoUrl);
            blobUrlsRef.current = blobUrlsRef.current.filter((u) => u !== removida.caminhoUrl);
        }

        setMidias((atuais) => atuais.filter((m) => m.localKey !== localKey));
        setMidiaPorIntertitulo((atual) => {
            const proximo: Record<number, string> = {};
            Object.entries(atual).forEach(([idx, key]) => {
                if (key !== localKey) proximo[Number(idx)] = key;
            });
            return proximo;
        });

        if (removida.isCapa) onCapaRemovida();
    };

    const vincularIntertitulo = (index: number, localKey: string) => {
        setMidiaPorIntertitulo((atual) => ({ ...atual, [index]: localKey }));
    };

    const enviarEObterCapa = async (capaFallback: string): Promise<string> => {
        let urlCapa = capaFallback;

        for (const midia of midias) {
            if (midia.origem === "url") {
                if (!ehUrlHttpValida(midia.caminhoUrl)) {
                    throw new Error(`URL inválida na mídia "${midia.nomeArquivo}".`);
                }
                if (midia.caminhoUrl.length > LIMITES_MIDIA.caminhoUrlMax) {
                    throw new Error(
                        `A URL de "${midia.nomeArquivo}" ultrapassa ${LIMITES_MIDIA.caminhoUrlMax} caracteres.`,
                    );
                }
            }

            // Etapa Cloudflare R2: enviar `midia.caminhoUrl` ao back-end para baixar,
            // validar, salvar no R2 e retornar a URL final do R2.
            const urlFinal = midia.file
                ? await MidiaController.enviarArquivo(midia.file)
                : midia.caminhoUrl;

            if (midia.isCapa) urlCapa = urlFinal;
        }

        return urlCapa;
    };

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
};
