import type { ChangeEvent, RefObject } from "react";
import type { OrigemValidacaoMidia } from "../../hooks/usePostagemMidias";
import type { Intertitulo } from "../../interfaces/Intertitulo";
import type { MidiaLocalDraft } from "../../utils/postagemForm";
import { LIMITES_MIDIA } from "../../utils/validarMidia";
import MidiaCard, { MidiaCardCarregando } from "./MidiaCard";
import styles from "./CadastroPostagem.module.css";

type MidiasManagerProps = {
    midias: MidiaLocalDraft[];
    capaAtual: string;
    urlMidiaInput: string;
    onUrlChange: (valor: string) => void;
    validando: boolean;
    origemValidacao?: OrigemValidacaoMidia;
    desabilitado: boolean;
    inputRef: RefObject<HTMLInputElement | null>;
    onAdicionarArquivos: (event: ChangeEvent<HTMLInputElement>) => Promise<void>;
    onAdicionarPorUrl: () => Promise<void>;
    onAtualizar: <K extends keyof MidiaLocalDraft>(
        localKey: string,
        campo: K,
        valor: MidiaLocalDraft[K],
    ) => void;
    onDefinirCapa: (localKey: string) => void;
    onRemover: (localKey: string) => void;
    intertitulos: Omit<Intertitulo, "id">[];
    midiaPorIntertitulo: Record<number, string>;
    onVincularIntertitulo: (index: number, localKey: string) => void;
};

const MidiasManager = ({
    midias,
    capaAtual,
    urlMidiaInput,
    onUrlChange,
    validando,
    origemValidacao = null,
    desabilitado,
    inputRef,
    onAdicionarArquivos,
    onAdicionarPorUrl,
    onAtualizar,
    onDefinirCapa,
    onRemover,
    intertitulos,
    midiaPorIntertitulo,
    onVincularIntertitulo,
}: MidiasManagerProps) => {
    const carregandoUrl = validando && origemValidacao === "url";
    const bloqueado = validando || desabilitado;
    const mensagemCarregamento =
        origemValidacao === "url"
            ? "Carregando e validando imagem da URL..."
            : "Validando mídia e lendo dimensões...";

    return (
        <>
            <div className={styles.fieldFull}>
                <label className={styles.field}>
                    <span>Mídias da postagem (arquivo ou URL)</span>
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm"
                        multiple
                        disabled={bloqueado}
                        onChange={(e) => void onAdicionarArquivos(e)}
                    />
                </label>

                <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.65rem" }}>
                    <input
                        type="url"
                        maxLength={LIMITES_MIDIA.caminhoUrlMax}
                        value={urlMidiaInput}
                        disabled={bloqueado}
                        placeholder="Ou cole a URL da imagem (https://...)"
                        style={{ flex: 1 }}
                        onChange={(e) => onUrlChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                void onAdicionarPorUrl();
                            }
                        }}
                    />
                    <button
                        type="button"
                        className={styles.secondary}
                        disabled={bloqueado}
                        onClick={() => void onAdicionarPorUrl()}
                    >
                        {carregandoUrl ? "Carregando..." : "Adicionar URL"}
                    </button>
                </div>

                {midias.length === 0 && !validando && capaAtual && (
                    <div style={{ marginTop: "0.75rem" }}>
                        <img
                            src={capaAtual}
                            alt="Capa atual da postagem"
                            referrerPolicy="no-referrer"
                            style={{
                                width: "100%",
                                maxWidth: "260px",
                                aspectRatio: "16 / 9",
                                objectFit: "cover",
                                borderRadius: "6px",
                                border: "1px solid var(--color-border, #d8e0e6)",
                            }}
                        />
                        <small className={styles.helperText} style={{ display: "block", marginTop: "0.25rem" }}>
                            Capa atual mantida caso nenhuma nova imagem seja marcada como capa.
                        </small>
                    </div>
                )}

                {(midias.length > 0 || validando) && (
                    <div style={{ display: "grid", gap: "0.75rem", marginTop: "0.75rem" }}>
                        {midias.map((midia) => (
                            <MidiaCard
                                key={midia.localKey}
                                midia={midia}
                                onAtualizar={onAtualizar}
                                onDefinirCapa={onDefinirCapa}
                                onRemover={onRemover}
                            />
                        ))}
                        {validando && <MidiaCardCarregando mensagem={mensagemCarregamento} />}
                    </div>
                )}
            </div>

            {intertitulos.length > 0 && midias.length > 0 && (
                <div className={styles.fieldFull}>
                    <span style={{ fontWeight: 600 }}>Mídia vinculada por intertítulo (opcional)</span>
                    <div style={{ display: "grid", gap: "0.5rem", marginTop: "0.4rem" }}>
                        {intertitulos.map((it, idx) => (
                            <label
                                key={`${idx}-${it.posicao}`}
                                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", alignItems: "center" }}
                            >
                                <small className={styles.helperText}>
                                    #{idx + 1} — {it.titulo?.trim() || "Sem título"}
                                </small>
                                <select
                                    value={midiaPorIntertitulo[idx] ?? ""}
                                    onChange={(e) => onVincularIntertitulo(idx, e.target.value)}
                                >
                                    <option value="">Sem mídia</option>
                                    {midias.map((m) => (
                                        <option key={m.localKey} value={m.localKey}>
                                            {m.nomeArquivo} {m.isCapa ? "(Capa)" : ""}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
};

export default MidiasManager;
