import { useEffect, useState, type ChangeEvent } from "react";
import { useLoaderData, useLocation, useNavigate, useRevalidator } from "react-router-dom";
import MeuPerfilForm from "../../components/dashboard/MeuPerfilForm";
import { MidiaController } from "../../controllers/MidiaController";
import { PostagemController } from "../../controllers/PostagemController";
import UsuarioController from "../../controllers/UsuarioController";
import type { AuthenticatedUser } from "../../interfaces/Auth";
import type { SecaoDashboard } from "../../interfaces/Dashboard";
import type { Midia } from "../../interfaces/Midia";
import { STATUS_OPCOES, type PostagemResponse, type Status } from "../../interfaces/Postagem";
import type { Usuario } from "../../interfaces/Usuario";
import CadastrarUsuarioPage from "../cadastrarUsuario/CadastrarUsuarioPage";
import styles from "./Dashboard.module.css";
import SidebarDashboard from "./SideBarDashboard";

interface DashboardLoaderData {
    usuario: AuthenticatedUser;
}

const formatarData = (dataIso?: string): string => {
    if (!dataIso) return "—";
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) return "—";
    return new Intl.DateTimeFormat("pt-BR").format(data);
};

const obterClasseStatus = (status?: Status): string => {
    if (status === "PUBLICADA") return styles.badgePublished;
    if (status === "ARQUIVADA") return styles.badgeArchived;
    return styles.badgeDraft;
};

const Dashboard = () => {
    const { usuario } = useLoaderData() as DashboardLoaderData;
    const navegar = useNavigate();
    const location = useLocation();
    const revalidator = useRevalidator();

    const nomeUsuario = usuario.nome || usuario.email || "Administrador";

    const [secaoAtiva, setSecaoAtiva] = useState<SecaoDashboard>(
        (location.state as { secao?: SecaoDashboard } | null)?.secao ?? "painel",
    );
    const [formUsuarioAberto, setFormUsuarioAberto] = useState(false);

    // Notícias
    const [noticias, setNoticias] = useState<PostagemResponse[]>([]);
    const [filtroStatus, setFiltroStatus] = useState<string>("TODOS");
    const [carregandoNoticias, setCarregandoNoticias] = useState(false);
    const [erroNoticias, setErroNoticias] = useState("");
    const [versaoNoticias, setVersaoNoticias] = useState(0);
    const [processandoId, setProcessandoId] = useState<string | null>(null);
    const [mensagemNoticia, setMensagemNoticia] = useState("");

    // Usuários
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [carregandoUsuarios, setCarregandoUsuarios] = useState(false);
    const [erroUsuarios, setErroUsuarios] = useState("");
    const [versaoUsuarios, setVersaoUsuarios] = useState(0);

    // Mídias
    const [midias, setMidias] = useState<Midia[]>([]);
    const [carregandoMidias, setCarregandoMidias] = useState(false);
    const [erroMidias, setErroMidias] = useState("");
    const [enviandoMidia, setEnviandoMidia] = useState(false);
    const [mensagemMidia, setMensagemMidia] = useState("");
    const [versaoMidias, setVersaoMidias] = useState(0);

    useEffect(() => {
        if (secaoAtiva !== "noticias") return;
        const controlador = new AbortController();

        const carregar = async () => {
            setCarregandoNoticias(true);
            setErroNoticias("");
            try {
                const lista = await PostagemController.getPostagens(controlador.signal);
                setNoticias(lista);
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") return;
                setErroNoticias("Não foi possível carregar as notícias.");
            } finally {
                if (!controlador.signal.aborted) setCarregandoNoticias(false);
            }
        };

        void carregar();
        return () => controlador.abort();
    }, [secaoAtiva, versaoNoticias]);

    useEffect(() => {
        if (secaoAtiva !== "usuarios") return;
        const controlador = new AbortController();

        const carregar = async () => {
            setCarregandoUsuarios(true);
            setErroUsuarios("");
            try {
                const lista = await UsuarioController.listar(controlador.signal);
                setUsuarios(lista);
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") return;
                const fallback = (usuario.autores ?? []).map((autor) => ({
                    id: autor.id,
                    nome: autor.nome,
                }));
                setUsuarios(fallback);
                setErroUsuarios(
                    "Listagem completa indisponível no momento; exibindo autores da sessão.",
                );
            } finally {
                if (!controlador.signal.aborted) setCarregandoUsuarios(false);
            }
        };

        void carregar();
        return () => controlador.abort();
    }, [secaoAtiva, versaoUsuarios, usuario.autores]);

    useEffect(() => {
        if (secaoAtiva !== "midias") return;
        const controlador = new AbortController();

        const carregar = async () => {
            setCarregandoMidias(true);
            setErroMidias("");
            try {
                const lista = await MidiaController.listar(controlador.signal);
                setMidias(lista);
            } catch (error) {
                if (error instanceof DOMException && error.name === "AbortError") return;
                setErroMidias("Não foi possível carregar a biblioteca de mídias.");
            } finally {
                if (!controlador.signal.aborted) setCarregandoMidias(false);
            }
        };

        void carregar();
        return () => controlador.abort();
    }, [secaoAtiva, versaoMidias]);

    const aoEnviarMidia = async (event: ChangeEvent<HTMLInputElement>) => {
        const arquivo = event.target.files?.[0];
        if (!arquivo) return;

        setEnviandoMidia(true);
        setErroMidias("");
        setMensagemMidia("");

        try {
            const url = await MidiaController.enviarArquivo(arquivo);
            setMensagemMidia(`Arquivo enviado: ${url}`);
            setVersaoMidias((v) => v + 1);
            void revalidator.revalidate();
        } catch (error) {
            setErroMidias(
                error instanceof Error ? error.message : "Erro ao enviar mídia.",
            );
        } finally {
            setEnviandoMidia(false);
            event.target.value = "";
        }
    };

    const novaPostagem = () => navegar("/dashboard/postagens/nova");

    const abrirEdicao = (item: PostagemResponse) => {
        if (item.id === undefined || item.id === null || item.id === "") {
            setErroNoticias("Não foi possível identificar o ID desta postagem.");
            return;
        }
        navegar(`/dashboard/postagens/${item.id}`, { state: { postagem: item } });
    };

    const alternarArquivamento = async (item: PostagemResponse) => {
        if (item.id === undefined || item.id === null || item.id === "") {
            setErroNoticias("Não foi possível identificar o ID desta postagem.");
            return;
        }

        const estaArquivada = item.status === "ARQUIVADA";
        const acao = estaArquivada ? "restaurar para rascunho" : "arquivar";
        if (!window.confirm(`Deseja ${acao} "${item.titulo || "esta postagem"}"?`)) {
            return;
        }

        setProcessandoId(String(item.id));
        setErroNoticias("");
        setMensagemNoticia("");

        try {
            await PostagemController.alterarStatus(
                item.id,
                estaArquivada ? "RASCUNHO" : "ARQUIVADA",
            );
            setMensagemNoticia(
                estaArquivada
                    ? "Postagem restaurada para rascunho."
                    : "Postagem arquivada com sucesso.",
            );
            setVersaoNoticias((v) => v + 1);
            void revalidator.revalidate();
        } catch (error) {
            setErroNoticias(
                error instanceof Error
                    ? error.message
                    : "Não foi possível alterar o status da postagem.",
            );
        } finally {
            setProcessandoId(null);
        }
    };

    const noticiasFiltradas =
        filtroStatus === "TODOS"
            ? noticias
            : noticias.filter((item) => item.status === filtroStatus);

    return (
        <main className={styles.page}>
            <SidebarDashboard
                usuario={usuario}
                ativo={secaoAtiva}
                onSelecionar={setSecaoAtiva}
            />

            <section className={styles.content} aria-labelledby="dashboard-title">
                <header className={styles.header}>
                    <div>
                        <span className={styles.eyebrow}>Área administrativa</span>
                        <h1 id="dashboard-title">Olá, {nomeUsuario}</h1>
                        <p>Acompanhe e gerencie a operação do portal em um só lugar.</p>
                    </div>
                    <span className={styles.status}>
                        {revalidator.state === "loading" ? "Atualizando..." : "Sessão ativa"}
                    </span>
                </header>

                {secaoAtiva === "painel" && (
                    <>
                        <section aria-labelledby="metrics-title">
                            <div className={styles.sectionHeading}>
                                <h2 id="metrics-title">Visão geral</h2>
                                <span>Totais registrados</span>
                            </div>
                            <div className={styles.metrics}>
                                <article className={styles.metric}>
                                    <span>Postagens</span>
                                    <strong>{usuario.totalPostagem ?? "—"}</strong>
                                    <small>Matérias no banco</small>
                                </article>
                                <article className={styles.metric}>
                                    <span>Mídias</span>
                                    <strong>{usuario.totalMidia ?? "—"}</strong>
                                    <small>Arquivos cadastrados</small>
                                </article>
                                <article className={styles.metric}>
                                    <span>Usuários</span>
                                    <strong>{usuario.totalUsuario ?? "—"}</strong>
                                    <small>Contas da redação</small>
                                </article>
                            </div>
                        </section>

                        <section className={styles.actionsSection} aria-labelledby="actions-title">
                            <div className={styles.sectionHeading}>
                                <h2 id="actions-title">Ações rápidas</h2>
                                <span>Fluxos frequentes</span>
                            </div>
                            <div className={styles.actions}>
                                <button
                                    type="button"
                                    className={styles.action}
                                    onClick={novaPostagem}
                                >
                                    <span className={styles.actionIcon}>+</span>
                                    <span>Criar nova postagem</span>
                                </button>

                                <button
                                    type="button"
                                    className={styles.action}
                                    onClick={() => {
                                        setSecaoAtiva("usuarios");
                                        setFormUsuarioAberto(true);
                                    }}
                                >
                                    <span className={styles.actionIcon}>+</span>
                                    <span>Cadastrar usuário</span>
                                </button>

                                <button
                                    type="button"
                                    className={styles.action}
                                    onClick={() => setSecaoAtiva("perfil")}
                                >
                                    <span className={styles.actionIcon}>✎</span>
                                    <span>Editar meu perfil</span>
                                </button>
                            </div>
                        </section>
                    </>
                )}

                {secaoAtiva === "noticias" && (
                    <section aria-labelledby="noticias-title">
                        <div className={styles.panelToolbar}>
                            <div className={styles.sectionHeading}>
                                <h2 id="noticias-title">Notícias</h2>
                                <span>{noticiasFiltradas.length} exibidas</span>
                            </div>
                            <div className={styles.toolbarActions}>
                                <select
                                    className={styles.filterSelect}
                                    aria-label="Filtrar por status"
                                    value={filtroStatus}
                                    onChange={(e) => setFiltroStatus(e.target.value)}
                                >
                                    <option value="TODOS">Todos os status</option>
                                    {STATUS_OPCOES.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className={styles.primaryButton}
                                    onClick={novaPostagem}
                                >
                                    + Nova postagem
                                </button>
                            </div>
                        </div>

                        {mensagemNoticia && (
                            <p className={styles.successAlert} role="status">
                                {mensagemNoticia}
                            </p>
                        )}

                        <div className={styles.panelCard}>
                            {carregandoNoticias && (
                                <p className={styles.emptyState}>Carregando notícias...</p>
                            )}
                            {!carregandoNoticias && erroNoticias && (
                                <div className={styles.errorAlert} role="alert">
                                    <span>{erroNoticias}</span>
                                    <button
                                        type="button"
                                        className={styles.secondaryButton}
                                        onClick={() => setVersaoNoticias((v) => v + 1)}
                                    >
                                        Tentar novamente
                                    </button>
                                </div>
                            )}
                            {!carregandoNoticias && !erroNoticias && noticiasFiltradas.length === 0 && (
                                <p className={styles.emptyState}>Nenhuma notícia encontrada.</p>
                            )}
                            {!carregandoNoticias && !erroNoticias && noticiasFiltradas.length > 0 && (
                                <div className={styles.tableWrapper}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Título</th>
                                                <th>Categoria</th>
                                                <th>Tags/Editoriais</th>
                                                <th>Intertítulos</th>
                                                <th>Status</th>
                                                <th>Data</th>
                                                <th>Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {noticiasFiltradas.map((item, idx) => {
                                                const arquivada = item.status === "ARQUIVADA";
                                                const ocupada =
                                                    item.id !== undefined &&
                                                    processandoId === String(item.id);

                                                return (
                                                    <tr
                                                        key={item.id ?? `${item.titulo ?? "post"}-${idx}`}
                                                        className={arquivada ? styles.rowArchived : undefined}
                                                    >
                                                        <td>{item.titulo || "Sem título"}</td>
                                                        <td>{item.editoriais?.length ?? 0}</td>
                                                        <td>{item.intertitulos?.length ?? 0}</td>
                                                        <td>
                                                            <span
                                                                className={`${styles.badgeStatus} ${obterClasseStatus(item.status)}`}
                                                            >
                                                                {item.status || "—"}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {formatarData(
                                                                item.dataPublicacao || item.dataCriacao,
                                                            )}
                                                        </td>
                                                        <td>
                                                            <div className={styles.rowActions}>
                                                                <button
                                                                    type="button"
                                                                    className={styles.actionSmall}
                                                                    onClick={() => abrirEdicao(item)}
                                                                >
                                                                    Editar
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className={
                                                                        arquivada
                                                                            ? styles.actionRestore
                                                                            : styles.actionArchive
                                                                    }
                                                                    disabled={ocupada}
                                                                    onClick={() =>
                                                                        void alternarArquivamento(item)
                                                                    }
                                                                >
                                                                    {ocupada
                                                                        ? "..."
                                                                        : arquivada
                                                                            ? "Restaurar"
                                                                            : "Arquivar"}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {secaoAtiva === "usuarios" && (
                    <section aria-labelledby="usuarios-title">
                        <div className={styles.panelToolbar}>
                            <div className={styles.sectionHeading}>
                                <h2 id="usuarios-title">Usuários</h2>
                                <span>{usuario.totalUsuario ?? usuarios.length} cadastrados</span>
                            </div>
                            <div className={styles.toolbarActions}>
                                <button
                                    type="button"
                                    className={styles.secondaryButton}
                                    onClick={() => setSecaoAtiva("perfil")}
                                >
                                    Editar meu perfil
                                </button>
                                <button
                                    type="button"
                                    className={styles.primaryButton}
                                    onClick={() => setFormUsuarioAberto((aberto) => !aberto)}
                                >
                                    {formUsuarioAberto ? "Fechar formulário" : "+ Novo usuário"}
                                </button>
                            </div>
                        </div>

                        {formUsuarioAberto && (
                            <div className={styles.embeddedFormWrapper}>
                                <CadastrarUsuarioPage
                                    embutido
                                    onUsuarioCadastrado={() => {
                                        setVersaoUsuarios((v) => v + 1);
                                        void revalidator.revalidate();
                                    }}
                                    onCancelar={() => setFormUsuarioAberto(false)}
                                />
                            </div>
                        )}

                        {erroUsuarios && (
                            <p className={styles.warningAlert} role="status">
                                {erroUsuarios}
                            </p>
                        )}

                        <div className={styles.panelCard}>
                            {carregandoUsuarios && (
                                <p className={styles.emptyState}>Carregando usuários...</p>
                            )}
                            {!carregandoUsuarios && usuarios.length === 0 && (
                                <p className={styles.emptyState}>Nenhum usuário encontrado.</p>
                            )}
                            {!carregandoUsuarios && usuarios.length > 0 && (
                                <ul className={styles.userList}>
                                    {usuarios.map((item) => {
                                        const ehProprioUsuario =
                                            usuario.id !== undefined &&
                                            String(item.id) === String(usuario.id);

                                        return (
                                            <li key={item.id} className={styles.userItem}>
                                                <div className={styles.userInfo}>
                                                    <span
                                                        className={styles.userAvatar}
                                                        aria-hidden="true"
                                                    >
                                                        {(item.nome || "U").charAt(0).toUpperCase()}
                                                    </span>
                                                    <div>
                                                        <strong>
                                                            {item.nome} {item.sobrenome ?? ""}{" "}
                                                            {ehProprioUsuario && (
                                                                <span className={styles.youBadge}>
                                                                    Você
                                                                </span>
                                                            )}
                                                        </strong>
                                                        {item.email && <small>{item.email}</small>}
                                                    </div>
                                                </div>
                                                {ehProprioUsuario && (
                                                    <button
                                                        type="button"
                                                        className={styles.secondaryButton}
                                                        onClick={() => setSecaoAtiva("perfil")}
                                                    >
                                                        Editar
                                                    </button>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </section>
                )}

                {secaoAtiva === "midias" && (
                    <section aria-labelledby="midias-title">
                        <div className={styles.panelToolbar}>
                            <div className={styles.sectionHeading}>
                                <h2 id="midias-title">Mídias</h2>
                                <span>{usuario.totalMidia ?? midias.length} arquivos</span>
                            </div>
                            <label className={styles.primaryButton}>
                                {enviandoMidia ? "Enviando..." : "+ Enviar arquivo"}
                                <input
                                    type="file"
                                    accept="image/*,video/*"
                                    hidden
                                    disabled={enviandoMidia}
                                    onChange={aoEnviarMidia}
                                />
                            </label>
                        </div>

                        {mensagemMidia && (
                            <p className={styles.successAlert} role="status">
                                {mensagemMidia}
                            </p>
                        )}
                        {erroMidias && (
                            <p className={styles.errorAlert} role="alert">
                                {erroMidias}
                            </p>
                        )}

                        <div className={styles.panelCard}>
                            {carregandoMidias && (
                                <p className={styles.emptyState}>Carregando mídias...</p>
                            )}
                            {!carregandoMidias && midias.length === 0 && (
                                <p className={styles.emptyState}>
                                    Nenhuma mídia listada ainda. Use &ldquo;+ Enviar arquivo&rdquo;
                                    para adicionar.
                                </p>
                            )}
                            {!carregandoMidias && midias.length > 0 && (
                                <div className={styles.mediaGrid}>
                                    {midias.map((midia, idx) => {
                                        // Confira os nomes em src/interfaces/Midia.ts
                                        const dados = midia as unknown as Record<string, string | number | undefined>;
                                        const url = String(dados.url ?? dados.caminho ?? "");
                                        const titulo = String(
                                            dados.nome ?? dados.nomeArquivo ?? `Mídia ${idx + 1}`,
                                        );

                                        return (
                                            <article
                                                key={String(dados.id ?? idx)}
                                                className={styles.mediaCard}
                                            >
                                                {url && (
                                                    <img
                                                        src={url}
                                                        alt={titulo}
                                                        className={styles.mediaThumb}
                                                    />
                                                )}
                                                <div className={styles.mediaBody}>
                                                    <span className={styles.mediaName}>
                                                        {titulo}
                                                    </span>
                                                    {url && (
                                                        <button
                                                            type="button"
                                                            className={styles.secondaryButton}
                                                            onClick={() =>
                                                                void navigator.clipboard.writeText(
                                                                    url,
                                                                )
                                                            }
                                                        >
                                                            Copiar URL
                                                        </button>
                                                    )}
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {secaoAtiva === "perfil" && (
                    <MeuPerfilForm
                        usuario={usuario}
                        onPerfilAtualizado={() => {
                            setVersaoUsuarios((v) => v + 1);
                            void revalidator.revalidate();
                        }}
                        onCancelar={() => setSecaoAtiva("painel")}
                    />
                )}
            </section>
        </main>
    );
};

export default Dashboard;