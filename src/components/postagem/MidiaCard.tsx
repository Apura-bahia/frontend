import type { CSSProperties } from "react";
import { formatarDataHora, type MidiaLocalDraft } from "../../utils/postagemForm";
import { LIMITES_MIDIA } from "../../utils/validarMidia";
import styles from "./CadastroPostagem.module.css";

type MidiaCardProps = {
    midia: MidiaLocalDraft;
    onAtualizar: <K extends keyof MidiaLocalDraft>(
        localKey: string,
        campo: K,
        valor: MidiaLocalDraft[K],
    ) => void;
    onDefinirCapa: (localKey: string) => void;
    onRemover: (localKey: string) => void;
};

const ESTILO_CARD: CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "0.85rem",
    padding: "0.85rem",
    border: "1px solid var(--color-border, #d8e0e6)",
    borderRadius: "8px",
    background: "#f9fafb",
};

const ESTILO_MEDIA: CSSProperties = {
    width: "100%",
    aspectRatio: "16 / 10",
    objectFit: "cover",
    borderRadius: "6px",
};

type MidiaCardCarregandoProps = {
    mensagem: string;
};

export const MidiaCardCarregando = ({ mensagem }: MidiaCardCarregandoProps) => (
    <article
        role="status"
        aria-live="polite"
        aria-busy="true"
        style={{ ...ESTILO_CARD, alignItems: "center" }}
    >
        <div
            style={{
                ...ESTILO_MEDIA,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                background: "#eef2f6",
                color: "#475569",
                fontSize: "0.875rem",
            }}
        >
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
            >
                <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="#cbd5e1"
                    strokeWidth="3"
                />
                <path
                    d="M21 12a9 9 0 0 0-9-9"
                    stroke="#0f2d46"
                    strokeWidth="3"
                    strokeLinecap="round"
                >
                    <animateTransform
                        attributeName="transform"
                        type="rotate"
                        from="0 12 12"
                        to="360 12 12"
                        dur="0.8s"
                        repeatCount="indefinite"
                    />
                </path>
            </svg>
            <span>Carregando...</span>
        </div>

        <div style={{ display: "grid", gap: "0.35rem" }}>
            <strong style={{ fontSize: "0.95rem", color: "#0f2d46" }}>
                {mensagem}
            </strong>
            <small className={styles.helperText}>
                As opções de texto alternativo, legenda e créditos aparecerão assim que o carregamento terminar.
            </small>
        </div>
    </article>
);

const MidiaCard = ({ midia: m, onAtualizar, onDefinirCapa, onRemover }: MidiaCardProps) => {
    const ehVideo = m.tipoArquivo.startsWith("video/");
    const origemLabel =
        m.origem === "url" ? " · Link externo" : m.origem === "arquivo" ? " · Arquivo local" : "";
    const placeholderCredito =
        m.origem === "url"
            ? "Ex: Foto: Reprodução / Nome da fonte"
            : "Ex: Foto: ASCOM";

    return (
        <article style={ESTILO_CARD}>
            <div style={{ display: "grid", gap: "0.35rem" }}>
                {ehVideo ? (
                    <video
                        src={m.caminhoUrl}
                        controls
                        style={ESTILO_MEDIA}
                    />
                ) : (
                    <img
                        src={m.caminhoUrl}
                        alt={m.altText || m.nomeArquivo}
                        referrerPolicy={m.origem !== "arquivo" ? "no-referrer" : undefined}
                        style={ESTILO_MEDIA}
                    />
                )}
                <small className={styles.helperText}>
                    {m.nomeArquivo}
                    {m.largura && m.altura ? ` · ${m.largura}×${m.altura}px` : ""}
                    {origemLabel}
                </small>
                {(m.criadoEm || m.atualizadoEm) && (
                    <small className={styles.helperText}>
                        Criado: {formatarDataHora(m.criadoEm)} | Atualizado:{" "}
                        {formatarDataHora(m.atualizadoEm)}
                    </small>
                )}
            </div>

            <div style={{ display: "grid", gap: "0.5rem" }}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "0.5rem",
                        flexWrap: "wrap",
                    }}
                >
                    <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                        <input
                            type="radio"
                            name="midia-capa"
                            checked={m.isCapa}
                            disabled={ehVideo}
                            onChange={() => onDefinirCapa(m.localKey)}
                        />
                        Usar como imagem de capa
                    </label>
                    <button
                        type="button"
                        className={styles.secondary}
                        onClick={() => onRemover(m.localKey)}
                    >
                        Remover
                    </button>
                </div>

                <label className={styles.field}>
                    <span>Texto alternativo (alt_text) *</span>
                    <input
                        type="text"
                        maxLength={LIMITES_MIDIA.altTextMax}
                        value={m.altText}
                        onChange={(e) => onAtualizar(m.localKey, "altText", e.target.value)}
                        placeholder="Descreva a imagem para acessibilidade e SEO"
                        required
                    />
                </label>

                <label className={styles.field}>
                    <span>Legenda</span>
                    <input
                        type="text"
                        maxLength={LIMITES_MIDIA.legendaMax}
                        value={m.legenda}
                        onChange={(e) => onAtualizar(m.localKey, "legenda", e.target.value)}
                        placeholder="Legenda da mídia"
                    />
                </label>

                <label className={styles.field}>
                    <span>Autor / créditos</span>
                    <input
                        type="text"
                        maxLength={LIMITES_MIDIA.autorMax}
                        value={m.autor}
                        onChange={(e) => onAtualizar(m.localKey, "autor", e.target.value)}
                        placeholder={placeholderCredito}
                    />
                </label>
            </div>
        </article>
    );
};

export default MidiaCard;
