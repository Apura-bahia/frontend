import {
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    type FocusEvent,
    type KeyboardEvent,
} from "react";
import styles from "./CadastroPostagem.module.css";

export interface OpcaoAutocomplete {
    id: string;
    label: string;
    detalhe?: string;
}

type AutocompleteMultiSelectProps = {
    opcoes: OpcaoAutocomplete[];
    selecionados: string[];
    onChange: (ids: string[]) => void;
    placeholder?: string;
    mensagemVazia?: string;
    mensagemSemResultados?: string;
    ariaLabel: string;
    limiteSugestoes?: number;
    carregando?: boolean;
    erroCarregamento?: string;
    desabilitado?: boolean;
    onBuscarRemoto?: (termo: string, signal: AbortSignal) => Promise<OpcaoAutocomplete[]>;
    debounceMs?: number;
};

const normalizarTexto = (texto: string): string =>
    texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const AutocompleteMultiSelect = ({
    opcoes,
    selecionados,
    onChange,
    placeholder = "Digite para pesquisar e adicionar...",
    mensagemVazia = "Nenhum item disponível.",
    mensagemSemResultados = "Nenhum resultado encontrado.",
    ariaLabel,
    limiteSugestoes = 8,
    carregando = false,
    erroCarregamento = "",
    desabilitado = false,
    onBuscarRemoto,
    debounceMs = 250,
}: AutocompleteMultiSelectProps) => {
    const [busca, setBusca] = useState("");
    const [aberto, setAberto] = useState(false);
    const [indiceAtivo, setIndiceAtivo] = useState(0);
    const [opcoesRemotas, setOpcoesRemotas] = useState<OpcaoAutocomplete[] | null>(null);
    const [buscandoRemoto, setBuscandoRemoto] = useState(false);
    const [erroRemoto, setErroRemoto] = useState("");
    const [cacheOpcoes, setCacheOpcoes] = useState(() => new Map<string, OpcaoAutocomplete>(),
);


    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const buscarRemotoRef = useRef(onBuscarRemoto);
    const listboxId = useId();
    const temBuscaRemota = Boolean(onBuscarRemoto);

    useEffect(() => {
        buscarRemotoRef.current = onBuscarRemoto;
    }, [onBuscarRemoto]);

    // Mantém rótulos em cache para que chips já selecionados não percam o nome
    // quando a lista é filtrada ou substituída por busca remota.
    useEffect(() => {
        const novasEntradas = opcoesRemotas ? [...opcoes, ...opcoesRemotas] : opcoes;
        if (novasEntradas.length === 0) return;

        setCacheOpcoes((atual) => {
            let alterou = false;
            const proximo = new Map(atual);

            for (const item of novasEntradas) {
                const existente = proximo.get(item.id);
                if (
                    !existente ||
                    existente.label !== item.label ||
                    existente.detalhe !== item.detalhe
                ) {
                    proximo.set(item.id, item);
                    alterou = true;
                }
            }

            return alterou ? proximo : atual;
        });
    }, [opcoes, opcoesRemotas]);

    // Fecha o dropdown ao clicar fora do componente.
    useEffect(() => {
        const aoClicarFora = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) {
                setAberto(false);
            }
        };
        document.addEventListener("mousedown", aoClicarFora);
        return () => document.removeEventListener("mousedown", aoClicarFora);
    }, []);

    // Busca remota opcional com debounce e cancelamento via AbortController.
    useEffect(() => {
        if (!temBuscaRemota || !aberto) return;

        const termo = busca.trim();
        if (!termo) {
            setOpcoesRemotas(null);
            setBuscandoRemoto(false);
            setErroRemoto("");
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            const fnBuscar = buscarRemotoRef.current;
            if (!fnBuscar) return;

            setBuscandoRemoto(true);
            setErroRemoto("");
            try {
                const resultados = await fnBuscar(termo, controller.signal);
                if (!controller.signal.aborted) {
                    setOpcoesRemotas(resultados);
                }
            } catch (error: unknown) {
                if (!controller.signal.aborted) {
                    setOpcoesRemotas([]);
                    setErroRemoto(
                        error instanceof Error
                            ? error.message
                            : "Erro ao buscar recomendações.",
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setBuscandoRemoto(false);
                }
            }
        }, debounceMs);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [busca, aberto, temBuscaRemota, debounceMs]);

    const selecionadosSet = useMemo(() => new Set(selecionados), [selecionados]);

    const mapaOpcoesAtuais = useMemo(() => {
        const mapa = new Map<string, OpcaoAutocomplete>(cacheOpcoes);
        for (const item of opcoes) mapa.set(item.id, item);
        if (opcoesRemotas) {
            for (const item of opcoesRemotas) mapa.set(item.id, item);
        }
        return mapa;
    }, [cacheOpcoes, opcoes, opcoesRemotas]);

    const itensSelecionados = useMemo(
        () =>
            selecionados.map(
                (id) => mapaOpcoesAtuais.get(id) ?? { id, label: id },
            ),
        [selecionados, mapaOpcoesAtuais],
    );

    const { sugestoes, totalCorrespondencias } = useMemo(() => {
        const usarResultadoRemoto = Boolean(
            temBuscaRemota && busca.trim() && opcoesRemotas !== null,
        );
        const fonte = usarResultadoRemoto ? opcoesRemotas ?? [] : opcoes;
        const termoNormalizado = normalizarTexto(busca);

        const disponiveis = fonte.filter((item) => !selecionadosSet.has(item.id));
        const filtradas =
            usarResultadoRemoto || !termoNormalizado
                ? disponiveis
                : disponiveis.filter(
                    (item) =>
                        normalizarTexto(item.label).includes(termoNormalizado) ||
                        (item.detalhe
                            ? normalizarTexto(item.detalhe).includes(termoNormalizado)
                            : false),
                );

        return {
            sugestoes: filtradas.slice(0, limiteSugestoes),
            totalCorrespondencias: filtradas.length,
        };
    }, [opcoes, opcoesRemotas, temBuscaRemota, busca, selecionadosSet, limiteSugestoes]);

    useEffect(() => {
        setIndiceAtivo(0);
    }, [busca, aberto]);

    const selecionarOpcao = (opcao: OpcaoAutocomplete) => {
        if (desabilitado || selecionadosSet.has(opcao.id)) return;

        setCacheOpcoes((atual) => {
            const proximo = new Map(atual);
            proximo.set(opcao.id, opcao);
            return proximo;
        });

        onChange([...selecionados, opcao.id]);
        setBusca("");
        setOpcoesRemotas(null);
        setIndiceAtivo(0);
        setAberto(true);
        inputRef.current?.focus();
    };

    const removerOpcao = (id: string) => {
        if (desabilitado) return;
        onChange(selecionados.filter((itemId) => itemId !== id));
    };

    const aoSairDoFoco = (event: FocusEvent<HTMLDivElement>) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
            setAberto(false);
        }
    };

    const aoPressionarTecla = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!aberto) {
                setAberto(true);
                return;
            }
            if (sugestoes.length > 0) {
                setIndiceAtivo((atual) => (atual + 1) % sugestoes.length);
            }
            return;
        }

        if (event.key === "ArrowUp") {
            event.preventDefault();
            if (sugestoes.length > 0) {
                setIndiceAtivo((atual) => (atual - 1 + sugestoes.length) % sugestoes.length);
            }
            return;
        }

        if (event.key === "Enter") {
            // Impede o submit acidental do formulário de postagem ao escolher uma sugestão.
            event.preventDefault();
            if (aberto && sugestoes[indiceAtivo]) {
                selecionarOpcao(sugestoes[indiceAtivo]);
            }
            return;
        }

        if (event.key === "Escape") {
            setAberto(false);
        }
    };

    const carregandoLista = carregando || buscandoRemoto;
    const erroExibido = erroRemoto || erroCarregamento;
    const mostrarDropdown = aberto && !desabilitado;
    const temOpcoesNaBase = opcoes.length > 0 || (opcoesRemotas?.length ?? 0) > 0;
    const idOpcaoAtiva =
        mostrarDropdown && sugestoes[indiceAtivo]
            ? `${listboxId}-opt-${indiceAtivo}`
            : undefined;

    return (
        <div
            ref={containerRef}
            className={styles.autocompleteWrapper}
            onBlur={aoSairDoFoco}
        >
            <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label={ariaLabel}
                aria-expanded={mostrarDropdown}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={idOpcaoAtiva}
                autoComplete="off"
                value={busca}
                disabled={desabilitado}
                placeholder={placeholder}
                onFocus={() => setAberto(true)}
                onChange={(e) => {
                    setBusca(e.target.value);
                    if (!aberto) setAberto(true);
                }}
                onKeyDown={aoPressionarTecla}
            />

            {mostrarDropdown && (
                <div
                    id={listboxId}
                    role="listbox"
                    aria-label={`Sugestões de ${ariaLabel.toLowerCase()}`}
                    className={styles.autocompleteDropdown}
                >
                    {carregandoLista && (
                        <div className={styles.autocompleteStatus}>Carregando opções...</div>
                    )}

                    {!carregandoLista && erroExibido && (
                        <div className={styles.autocompleteError}>{erroExibido}</div>
                    )}

                    {!carregandoLista && !erroExibido && sugestoes.length > 0 && (
                        <>
                            {sugestoes.map((opcao, idx) => (
                                <button
                                    key={opcao.id}
                                    id={`${listboxId}-opt-${idx}`}
                                    type="button"
                                    role="option"
                                    aria-selected={idx === indiceAtivo}
                                    className={`${styles.autocompleteOption} ${idx === indiceAtivo ? styles.autocompleteOptionActive : ""
                                        }`}
                                    onMouseEnter={() => setIndiceAtivo(idx)}
                                    onMouseDown={(e) => {
                                        // Evita perder o foco do input antes da seleção.
                                        e.preventDefault();
                                        selecionarOpcao(opcao);
                                    }}
                                >
                                    <span>{opcao.label}</span>
                                    {opcao.detalhe && (
                                        <small className={styles.helperText}>{opcao.detalhe}</small>
                                    )}
                                </button>
                            ))}

                            {totalCorrespondencias > sugestoes.length && (
                                <div className={styles.autocompleteStatus}>
                                    Mostrando {sugestoes.length} de {totalCorrespondencias} — digite para refinar.
                                </div>
                            )}
                        </>
                    )}

                    {!carregandoLista && !erroExibido && sugestoes.length === 0 && (
                        <div className={styles.autocompleteStatus}>
                            {!temOpcoesNaBase && !busca.trim()
                                ? mensagemVazia
                                : temOpcoesNaBase && !busca.trim() && selecionados.length > 0
                                    ? "Todos os itens disponíveis já foram adicionados."
                                    : mensagemSemResultados}
                        </div>
                    )}
                </div>
            )}

            {itensSelecionados.length > 0 && (
                <div className={styles.chipList}>
                    {itensSelecionados.map((item) => (
                        <span key={item.id} className={styles.chip}>
                            {item.label}
                            <button
                                type="button"
                                className={styles.chipRemove}
                                disabled={desabilitado}
                                onClick={() => removerOpcao(item.id)}
                                aria-label={`Remover ${item.label}`}
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AutocompleteMultiSelect;
