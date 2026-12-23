import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { PostagemController } from "../../controllers/PostagemController";
import { usePostagemMidias } from "../../hooks/usePostagemMidias";
import type { UsuarioSelect } from "../../interfaces/Usuario";
import {
    STATUS_OPCOES,
    type PostagemRequest,
    type PostagemResponse,
    type Status,
} from "../../interfaces/Postagem";
import {
    formatarDataHora,
    FORMULARIO_INICIAL,
    gerarSlug,
    hidratarPostagem,
    montarPayloadPostagem,
    validarPostagemForm,
} from "../../utils/postagemForm";
import AutoresSelector from "./AutoresSelector";
import EditoriaisSelector from "./EditoriaisSelector";
import IntertitulosEditor, { type IntertituloDraft } from "./IntertitulosEditor";
import styles from "./CadastroPostagem.module.css";
import MidiasManager from "./MidiasManager";

type CadastroPostagemProps = {
    autores: UsuarioSelect[] | undefined;
    postagemEmEdicao?: PostagemResponse | null;
    onPostagemCriada?: () => void;
    onCancelar?: () => void;
};

const CadastroPostagem = ({
    autores,
    postagemEmEdicao,
    onPostagemCriada,
    onCancelar,
}: CadastroPostagemProps) => {
    const [formulario, setFormulario] = useState<PostagemRequest>(FORMULARIO_INICIAL);
    const [slugEditadoManualmente, setSlugEditadoManualmente] = useState(false);
    const [revisorId, setRevisorId] = useState("");
    const [dataPublicacao, setDataPublicacao] = useState("");
    const [mensagemErro, setMensagemErro] = useState("");
    const [mensagemSucesso, setMensagemSucesso] = useState("");
    const [estaEnviando, setEstaEnviando] = useState(false);

    const limparMensagens = useCallback(() => {
        setMensagemErro("");
        setMensagemSucesso("");
    }, []);

    const limparCapaDoForm = useCallback(() => {
        setFormulario((atual) => ({ ...atual, imagemCapa: "", foto: "" }));
    }, []);

    const gerenciadorMidias = usePostagemMidias({
        onErro: setMensagemErro,
        onLimparMensagens: limparMensagens,
        onCapaRemovida: limparCapaDoForm,
    });
    const { hidratar: hidratarMidias, limpar: limparMidias } = gerenciadorMidias;

    const estaEditando = Boolean(postagemEmEdicao?.id);

    useEffect(() => {
        limparMensagens();
        if (!postagemEmEdicao) {
            setFormulario(FORMULARIO_INICIAL);
            setSlugEditadoManualmente(false);
            setRevisorId("");
            setDataPublicacao("");
            limparMidias();
            return;
        }
        const dados = hidratarPostagem(postagemEmEdicao);
        setFormulario(dados.formulario);
        setSlugEditadoManualmente(dados.slugEditadoManualmente);
        setRevisorId(dados.revisorId);
        setDataPublicacao(dados.dataPublicacao);
        hidratarMidias(dados.midias, {});
    }, [postagemEmEdicao, limparMensagens, hidratarMidias, limparMidias]);

    const atualizarCampo = <K extends keyof PostagemRequest>(campo: K, valor: PostagemRequest[K]) => {
        setFormulario((atual) => ({ ...atual, [campo]: valor }));
        limparMensagens();
    };

    const alterarCampoTexto = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
        const { name, value } = event.target;
        const campo = name as keyof PostagemRequest;

        if (campo === "titulo") {
            setFormulario((atual) => ({
                ...atual,
                titulo: value,
                slug: slugEditadoManualmente ? atual.slug : gerarSlug(value),
            }));
            limparMensagens();
            return;
        }
        if (campo === "slug") {
            setSlugEditadoManualmente(true);
            atualizarCampo("slug", value);
            return;
        }
        if (campo === "status") {
            atualizarCampo(campo, value as Status);
            return;
        }

        setFormulario((atual) => ({ ...atual, [name]: value }));
        limparMensagens();
    };

    const limparFormulario = () => {
        setFormulario(FORMULARIO_INICIAL);
        setSlugEditadoManualmente(false);
        setRevisorId("");
        setDataPublicacao("");
        limparMidias();
        limparMensagens();
    };

    const enviarFormulario = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (estaEnviando || gerenciadorMidias.validandoMidia) return;

        limparMensagens();

        const intertitulosPreenchidos = (formulario.intertitulos ?? [])
            .filter((item) => item.titulo?.trim() || item.descricao?.trim())
            .map((item, idx) => ({ ...item, posicao: idx + 1 }));

        const formularioAjustado: PostagemRequest = {
            ...formulario,
            intertitulos: intertitulosPreenchidos,
        };

        const erroValidacao = validarPostagemForm(
            formularioAjustado,
            gerenciadorMidias.midias,
            postagemEmEdicao?.slug,
        );
        if (erroValidacao) {
            setMensagemErro(erroValidacao);
            return;
        }

        setEstaEnviando(true);
        try {
            const urlCapa = await gerenciadorMidias.enviarEObterCapa(
                formularioAjustado.imagemCapa || formularioAjustado.foto || "",
            );
            const payload = montarPayloadPostagem(
                formularioAjustado,
                urlCapa,
                postagemEmEdicao?.slug,
            );

            if (estaEditando && postagemEmEdicao?.id) {
                await PostagemController.atualizarPostagem(postagemEmEdicao.id, payload);
            } else {
                await PostagemController.criarPostagem(payload);
            }

            setMensagemSucesso(
                estaEditando ? "Postagem atualizada com sucesso!" : "Postagem cadastrada com sucesso!",
            );
            if (!estaEditando) limparFormulario();
            onPostagemCriada?.();
        } catch (error: unknown) {
            setMensagemErro(
                error instanceof Error
                    ? error.message
                    : estaEditando
                        ? "Não foi possível atualizar a postagem."
                        : "Não foi possível cadastrar a postagem.",
            );
        } finally {
            setEstaEnviando(false);
        }
    };

    const capaAtual =
        gerenciadorMidias.midias.find((m) => m.isCapa)?.caminhoUrl ||
        formulario.imagemCapa ||
        formulario.foto ||
        "";

    return (
        <section className={styles.card} aria-labelledby="cadastro-postagem-title">
            <div className={styles.heading}>
                <div>
                    <span className={styles.eyebrow}>Editorial</span>
                    <h2 id="cadastro-postagem-title">
                        {estaEditando ? "Editar postagem" : "Cadastrar nova postagem"}
                    </h2>
                    {postagemEmEdicao &&
                        (postagemEmEdicao.dataCriacao ||
                            postagemEmEdicao.dataEdicao ||
                            postagemEmEdicao.dataPublicacao) && (
                            <small className={styles.helperText}>
                                Criado em: {formatarDataHora(postagemEmEdicao.dataCriacao)} |
                                Atualizado em: {formatarDataHora(postagemEmEdicao.dataEdicao)} |
                                Publicado em: {formatarDataHora(postagemEmEdicao.dataPublicacao)}
                            </small>
                        )}
                </div>
                <span className={styles.badge}>{formulario.status ?? "RASCUNHO"}</span>
            </div>

            <form className={styles.form} onSubmit={enviarFormulario} noValidate>
                <div className={styles.grid}>
                    <label className={styles.field}>
                        <span>Título *</span>
                        <input
                            name="titulo"
                            type="text"
                            maxLength={255}
                            value={formulario.titulo ?? ""}
                            onChange={alterarCampoTexto}
                            placeholder="Digite o título da matéria"
                            required
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Subtítulo *</span>
                        <input
                            name="subtitulo"
                            type="text"
                            maxLength={255}
                            value={formulario.subtitulo ?? ""}
                            onChange={alterarCampoTexto}
                            placeholder="Resumo curto"
                            required
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Chapéu</span>
                        <input
                            name="chapeu"
                            type="text"
                            maxLength={255}
                            value={formulario.chapeu ?? ""}
                            onChange={alterarCampoTexto}
                            placeholder="Ex: Destaque da semana"
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Slug (URL) *</span>
                        <input
                            name="slug"
                            type="text"
                            maxLength={255}
                            value={formulario.slug ?? ""}
                            onChange={alterarCampoTexto}
                            placeholder="gerado-automaticamente-do-titulo"
                            required
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Status *</span>
                        <select name="status" value={formulario.status ?? "RASCUNHO"} onChange={alterarCampoTexto}>
                            {STATUS_OPCOES.map((statusOpcao) => (
                                <option key={statusOpcao} value={statusOpcao}>
                                    {statusOpcao}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className={styles.field}>
                        <span>Data de publicação</span>
                        <input
                            type="datetime-local"
                            value={dataPublicacao}
                            onChange={(e) => {
                                setDataPublicacao(e.target.value);
                                limparMensagens();
                            }}
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Revisor</span>
                        <select
                            value={revisorId}
                            onChange={(e) => {
                                setRevisorId(e.target.value);
                                limparMensagens();
                            }}
                        >
                            <option value="">Sem revisor definido</option>
                            {autores?.map((autor) => (
                                <option key={String(autor.id)} value={String(autor.id)}>
                                    {autor.nome}
                                </option>
                            ))}
                        </select>
                    </label>

                    <AutoresSelector
                        autores={autores}
                        selecionados={formulario.usuariosIds ?? []}
                        onChange={(usuariosIds) => atualizarCampo("usuariosIds", usuariosIds)}
                    />

                    <label className={styles.fieldFull}>
                        <span>Conteúdo *</span>
                        <textarea
                            name="conteudo"
                            value={formulario.conteudo ?? ""}
                            onChange={alterarCampoTexto}
                            rows={8}
                            placeholder="Escreva o texto da matéria"
                            required
                        />
                    </label>

                    <fieldset
                        className={styles.fieldFull}
                        style={{
                            border: "1px solid var(--color-border, #d8e0e6)",
                            borderRadius: "8px",
                            padding: "0.75rem 1rem",
                        }}
                    >
                        <legend style={{ padding: "0 0.35rem", fontWeight: 600 }}>Editoriais *</legend>
                        <EditoriaisSelector
                            selecionados={formulario.editoriaisIds ?? []}
                            onChange={(editoriaisIds) => atualizarCampo("editoriaisIds", editoriaisIds)}
                        />
                    </fieldset>

                    <IntertitulosEditor
                        intertitulos={(formulario.intertitulos ?? []) as IntertituloDraft[]}
                        onChange={(intertitulos) => atualizarCampo("intertitulos", intertitulos)}
                    />

                    <MidiasManager
                        midias={gerenciadorMidias.midias}
                        capaAtual={capaAtual}
                        urlMidiaInput={gerenciadorMidias.urlMidiaInput}
                        onUrlChange={(valor) => {
                            gerenciadorMidias.setUrlMidiaInput(valor);
                            setMensagemErro("");
                        }}
                        validando={gerenciadorMidias.validandoMidia}
                        origemValidacao={gerenciadorMidias.origemValidacao}
                        desabilitado={estaEnviando}
                        inputRef={gerenciadorMidias.inputMidiasRef}
                        onAdicionarArquivos={gerenciadorMidias.adicionarArquivos}
                        onAdicionarPorUrl={gerenciadorMidias.adicionarPorUrl}
                        onAtualizar={gerenciadorMidias.atualizarMidia}
                        onDefinirCapa={gerenciadorMidias.definirCapa}
                        onRemover={gerenciadorMidias.removerMidia}
                    />
                </div>

                {mensagemErro && (
                    <p className={styles.error} role="alert">
                        {mensagemErro}
                    </p>
                )}
                {mensagemSucesso && (
                    <p className={styles.success} role="status">
                        {mensagemSucesso}
                    </p>
                )}

                <div className={styles.actions}>
                    {onCancelar && (
                        <button type="button" className={styles.secondary} onClick={onCancelar}>
                            Fechar
                        </button>
                    )}
                    <button
                        type="button"
                        className={styles.secondary}
                        disabled={gerenciadorMidias.validandoMidia || estaEnviando}
                        onClick={limparFormulario}
                    >
                        Limpar
                    </button>
                    <button
                        type="submit"
                        className={styles.primary}
                        disabled={estaEnviando || gerenciadorMidias.validandoMidia}
                    >
                        {estaEnviando
                            ? "Salvando..."
                            : estaEditando
                                ? "Salvar alterações"
                                : "Salvar postagem"}
                    </button>
                </div>
            </form>
        </section>
    );
};

export default CadastroPostagem;
