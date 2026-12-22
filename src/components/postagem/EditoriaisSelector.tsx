import { useEffect, useMemo, useState } from "react";
import { EditorialController } from "../../controllers/EditorialController";
import type { Editorial } from "../../interfaces/Editorial";
import AutocompleteMultiSelect, { type OpcaoAutocomplete } from "./AutocompleteMultiSelect";

type EditoriaisSelectorProps = {
    selecionados: string[];
    onChange: (ids: string[]) => void;
    desabilitado?: boolean;
};

const EditoriaisSelector = ({
    selecionados,
    onChange,
    desabilitado = false,
}: EditoriaisSelectorProps) => {
    const [editoriais, setEditoriais] = useState<Editorial[]>([]);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        setCarregando(true);
        setErro("");

        EditorialController.listar(controller.signal)
            .then((lista) => {
                if (!controller.signal.aborted) {
                    setEditoriais(lista);
                }
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) {
                    setErro(
                        error instanceof Error
                            ? error.message
                            : "Erro ao carregar editoriais.",
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            });

        return () => controller.abort();
    }, []);

    const opcoes = useMemo<OpcaoAutocomplete[]>(
        () =>
            editoriais.map((editorial) => ({
                id: String(editorial.id),
                label: editorial.nome,
                detalhe: editorial.slug,
            })),
        [editoriais],
    );

    return (
        <AutocompleteMultiSelect
            opcoes={opcoes}
            selecionados={selecionados}
            onChange={onChange}
            ariaLabel="Editoriais"
            placeholder="Digite para pesquisar e adicionar..."
            mensagemVazia="Nenhum editorial disponível."
            mensagemSemResultados="Nenhum editorial encontrado."
            carregando={carregando}
            erroCarregamento={erro}
            desabilitado={desabilitado}
        />
    );
};

export default EditoriaisSelector;
