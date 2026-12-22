import { useEffect, useState } from "react";
import { useLoaderData, useLocation, useNavigate, useParams } from "react-router-dom";
import CadastroPostagem from "../../components/postagem/CadastroPostagem";
import { PostagemController } from "../../controllers/PostagemController";
import type { AuthenticatedUser } from "../../interfaces/Auth";
import type { PostagemResponse } from "../../interfaces/Postagem";
import styles from "../dashboard/Dashboard.module.css";
import SidebarDashboard from "./SideBarDashboard";

const PostagemFormPage = () => {
    const { usuario } = useLoaderData() as { usuario: AuthenticatedUser };
    const { id } = useParams<{ id: string }>();
    const navegar = useNavigate();
    const { state } = useLocation();

    const ehEdicao = Boolean(id);
    const doState = (state as { postagem?: PostagemResponse } | null)?.postagem ?? null;

    const [postagem, setPostagem] = useState<PostagemResponse | null>(
        doState && String(doState.id) === id ? doState : null,
    );
    const [carregando, setCarregando] = useState(ehEdicao && !postagem);
    const [erro, setErro] = useState("");

    useEffect(() => {
        if (!ehEdicao || postagem) return;
        const controlador = new AbortController();

        const carregar = async () => {
            try {
                const lista = await PostagemController.getPostagens(controlador.signal);
                const encontrada = lista.find((p) => String(p.id) === id);
                if (!encontrada) {
                    setErro("Postagem não encontrada.");
                    return;
                }
                setPostagem(encontrada);
            } catch (e) {
                if (e instanceof DOMException && e.name === "AbortError") return;
                setErro("Não foi possível carregar a postagem.");
            } finally {
                if (!controlador.signal.aborted) setCarregando(false);
            }
        };

        void carregar();
        return () => controlador.abort();
    }, [ehEdicao, id, postagem]);

    const voltar = () => navegar("/dashboard", { state: { secao: "noticias" } });

    return (
        <main className={styles.page}>
            <SidebarDashboard
                usuario={usuario}
                ativo="noticias"
                onSelecionar={(secao) => navegar("/dashboard", { state: { secao } })}
            />
            <section className={styles.content}>
                <div style={{ marginBottom: "1rem" }}>
                    <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={voltar}
                    >
                        ← Voltar para Notícias
                    </button>
                </div>

                {carregando && <p className={styles.emptyState}>Carregando postagem...</p>}
                {erro && (
                    <p className={styles.errorAlert} role="alert">
                        {erro}
                    </p>
                )}
                {!carregando && !erro && (
                    <CadastroPostagem
                        key={postagem?.id ?? "nova"}
                        autores={usuario.autores}
                        postagemEmEdicao={postagem}
                        onPostagemCriada={voltar}
                        onCancelar={voltar}
                    />
                )}
            </section>
        </main>
    );
};

export default PostagemFormPage;