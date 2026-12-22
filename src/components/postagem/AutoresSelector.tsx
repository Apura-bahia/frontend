import { useMemo } from "react";
import type { UsuarioSelect } from "../../interfaces/Usuario";
import AutocompleteMultiSelect, { type OpcaoAutocomplete } from "./AutocompleteMultiSelect";
import styles from "./CadastroPostagem.module.css";

type AutoresSelectorProps = {
    autores: UsuarioSelect[] | undefined;
    selecionados: string[];
    onChange: (ids: string[]) => void;
    carregando?: boolean;
    desabilitado?: boolean;
    // Opcional para escalar futuramente com busca no back-end (GET /usuarios?busca=...)
    onBuscarRemoto?: (termo: string, signal: AbortSignal) => Promise<OpcaoAutocomplete[]>;
};

const AutoresSelector = ({
    autores,
    selecionados,
    onChange,
    carregando = false,
    desabilitado = false,
    onBuscarRemoto,
}: AutoresSelectorProps) => {
    const opcoes = useMemo<OpcaoAutocomplete[]>(
        () =>
            (autores ?? []).map((autor) => ({
                id: String(autor.id),
                label: autor.nome,
            })),
        [autores],
    );

    return (
        <fieldset
            className={styles.fieldFull}
            style={{
                border: "1px solid var(--color-border, #d8e0e6)",
                borderRadius: "8px",
                padding: "0.75rem 1rem",
            }}
        >
            <legend style={{ padding: "0 0.35rem", fontWeight: 600 }}>Autores / Editores *</legend>
            <AutocompleteMultiSelect
                opcoes={opcoes}
                selecionados={selecionados}
                onChange={onChange}
                ariaLabel="Autores e editores"
                placeholder="Digite para pesquisar e adicionar..."
                mensagemVazia="Nenhum autor disponível."
                mensagemSemResultados="Nenhum autor encontrado."
                carregando={carregando}
                desabilitado={desabilitado}
                onBuscarRemoto={onBuscarRemoto}
            />
        </fieldset>
    );
};

export default AutoresSelector;
