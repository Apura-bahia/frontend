import { useState, type DragEvent } from "react";
import type { Intertitulo } from "../../interfaces/Intertitulo";
import styles from "./CadastroPostagem.module.css";

export type IntertituloDraft = Omit<Intertitulo, "id">;

interface IntertitulosEditorProps {
    intertitulos: IntertituloDraft[];
    onChange: (novosIntertitulos: IntertituloDraft[]) => void;
}

const IntertitulosEditor = ({ intertitulos, onChange }: IntertitulosEditorProps) => {
    const [indiceArrastando, setIndiceArrastando] = useState<number | null>(null);
    const [indiceAlvo, setIndiceAlvo] = useState<number | null>(null);

    const normalizarPosicoes = (lista: IntertituloDraft[]): IntertituloDraft[] =>
        lista.map((item, i) => ({ ...item, posicao: i + 1 }));

    const adicionar = () => {
        const novoItem = {
            titulo: "",
            descricao: "",
            posicao: intertitulos.length + 1,
        } as IntertituloDraft;

        onChange([...intertitulos, novoItem]);
    };

    const atualizar = (indice: number, campo: "titulo" | "descricao", valor: string) => {
        const atualizados = intertitulos.map((item, i) =>
            i === indice ? { ...item, [campo]: valor } : item,
        );
        onChange(atualizados);
    };

    const moverPara = (origem: number, destino: number) => {
        if (
            origem === destino ||
            origem < 0 ||
            destino < 0 ||
            origem >= intertitulos.length ||
            destino >= intertitulos.length
        ) {
            return;
        }

        const copia = [...intertitulos];
        const [item] = copia.splice(origem, 1);
        copia.splice(destino, 0, item);
        onChange(normalizarPosicoes(copia));
    };

    const remover = (indice: number) => {
        const filtrados = intertitulos.filter((_, i) => i !== indice);
        onChange(normalizarPosicoes(filtrados));
    };

    const iniciarArraste = (event: DragEvent<HTMLButtonElement>, indice: number) => {
        setIndiceArrastando(indice);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(indice));

        const card = event.currentTarget.closest<HTMLElement>(
            `[data-intertitulo-index="${indice}"]`,
        );
        if (card) {
            event.dataTransfer.setDragImage(card, 24, 24);
        }
    };

    const aoPassarPorCima = (event: DragEvent<HTMLDivElement>, indice: number) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        if (indiceAlvo !== indice) {
            setIndiceAlvo(indice);
        }
    };

    const aoSoltar = (event: DragEvent<HTMLDivElement>, destino: number) => {
        event.preventDefault();
        const textoOrigem = event.dataTransfer.getData("text/plain");
        const origem =
            indiceArrastando !== null
                ? indiceArrastando
                : textoOrigem !== ""
                  ? Number(textoOrigem)
                  : -1;

        moverPara(origem, destino);
        setIndiceArrastando(null);
        setIndiceAlvo(null);
    };

    const encerrarArraste = () => {
        setIndiceArrastando(null);
        setIndiceAlvo(null);
    };

    return (
        <div className={styles.fieldFull}>
            <div className={styles.subHeader}>
                <span>Intertítulos da matéria ({intertitulos.length})</span>
                <button type="button" className={styles.secondary} onClick={adicionar}>
                    + Adicionar intertítulo
                </button>
            </div>

            {intertitulos.length === 0 && (
                <small className={styles.helperText}>
                    Nenhum intertítulo adicionado. Clique em &ldquo;+ Adicionar intertítulo&rdquo;
                    para criar blocos e arraste pela alça à esquerda para reordenar.
                </small>
            )}

            <div className={styles.intertitulosList}>
                {intertitulos.map((item, indice) => {
                    const campos = item as unknown as Record<
                        string,
                        string | number | undefined
                    >;
                    const estaArrastando = indiceArrastando === indice;
                    const ehAlvoDrop =
                        indiceAlvo === indice &&
                        indiceArrastando !== null &&
                        indiceArrastando !== indice;

                    return (
                        <div
                            key={indice}
                            data-intertitulo-index={indice}
                            className={`${styles.intertituloCard} ${styles.intertituloDraggable} ${
                                estaArrastando ? styles.intertituloDragging : ""
                            } ${ehAlvoDrop ? styles.intertituloDropTarget : ""}`}
                            onDragOver={(e) => aoPassarPorCima(e, indice)}
                            onDrop={(e) => aoSoltar(e, indice)}
                        >
                            <button
                                type="button"
                                className={styles.dragHandle}
                                draggable
                                onDragStart={(e) => iniciarArraste(e, indice)}
                                onDragEnd={encerrarArraste}
                                title="Segure e arraste para reordenar"
                                aria-label={`Arrastar bloco ${indice + 1} para mudar posição`}
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 16 16"
                                    fill="currentColor"
                                    aria-hidden="true"
                                >
                                    <circle cx="5" cy="3" r="1.4" />
                                    <circle cx="11" cy="3" r="1.4" />
                                    <circle cx="5" cy="8" r="1.4" />
                                    <circle cx="11" cy="8" r="1.4" />
                                    <circle cx="5" cy="13" r="1.4" />
                                    <circle cx="11" cy="13" r="1.4" />
                                </svg>
                            </button>

                            <div className={styles.intertituloBody}>
                                <div className={styles.subHeader}>
                                    <strong>Posição #{indice + 1}</strong>
                                    <div className={styles.inlineActions}>
                                        <button
                                            type="button"
                                            className={styles.secondary}
                                            disabled={indice === 0}
                                            onClick={() => moverPara(indice, indice - 1)}
                                            aria-label={`Mover bloco ${indice + 1} para cima`}
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.secondary}
                                            disabled={indice === intertitulos.length - 1}
                                            onClick={() => moverPara(indice, indice + 1)}
                                            aria-label={`Mover bloco ${indice + 1} para baixo`}
                                        >
                                            ↓
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.dangerButton}
                                            onClick={() => remover(indice)}
                                        >
                                            Remover
                                        </button>
                                    </div>
                                </div>

                                <label className={styles.field}>
                                    <span>Título do intertítulo</span>
                                    <input
                                        type="text"
                                        value={String(campos.titulo ?? "")}
                                        onChange={(e) => atualizar(indice, "titulo", e.target.value)}
                                        placeholder="Ex: Impacto nos municípios baianos"
                                    />
                                </label>

                                <label className={styles.field}>
                                    <span>Texto do bloco</span>
                                    <textarea
                                        rows={4}
                                        value={String(campos.descricao ?? "")}
                                        onChange={(e) =>
                                            atualizar(indice, "descricao", e.target.value)
                                        }
                                        placeholder="Escreva o conteúdo desta seção"
                                    />
                                </label>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default IntertitulosEditor;
