import { useLoaderData, Link } from "react-router-dom";
import type Postagem from "../../interfaces/Postagem";
import styles from "./EditorialPage.module.css";
import editorialImgFallback from "../../assets/imgs/Futebol-da-Formacao-a-Competicao.jpg";

interface EditorialPageProps {
    editorial: string;
}

const normalizarTexto = (valor?: string) => {
    if (!valor) return "";
    return String(valor)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase();
};

const normalizarData = (data?: string) => {
    if (!data) return null;
    const dateObj = new Date(data.replace(" ", "T").split(".")[0]);
    return Number.isNaN(dateObj.getTime()) ? null : dateObj;
};

const obterAlvosEditorial = (editorialNormalizado: string): string[] => {
    if (editorialNormalizado === "ESPORTE" || editorialNormalizado === "ESPORTES") {
        return ["ESPORTE", "ESPORTES"];
    }
    if (editorialNormalizado === "MUNICIPIOS" || editorialNormalizado === "MUNICIPIO") {
        return ["MUNICIPIOS", "MUNICIPIO", "CAMACARI", "SALVADOR"];
    }
    return [editorialNormalizado];
};

const EditorialPage = ({ editorial }: EditorialPageProps) => {
    const postagens = useLoaderData() as Postagem[] | null | undefined;

    const editorialProcurado = normalizarTexto(editorial);
    const alvosEditorial = obterAlvosEditorial(editorialProcurado);

    const editorialArticles = Array.isArray(postagens)
        ? postagens
            .filter((post) => {
                if (normalizarTexto(post.status) !== "PUBLICADA") {
                    return false;
                }

                if (
                    editorialProcurado === "ULTIMAS NOTICIAS" ||
                    editorialProcurado === "ULTIMASNOTICIAS"
                ) {
                    return true;
                }

                return (
                    Array.isArray(post.editoriais) &&
                    post.editoriais.some(
                        (ed) =>
                            alvosEditorial.includes(normalizarTexto(ed.slug)) ||
                            alvosEditorial.includes(normalizarTexto(ed.nome)),
                    )
                );
            })
            .sort((a, b) => {
                const timeA = normalizarData(a.dataPublicacao || a.dataCriacao)?.getTime() ?? 0;
                const timeB = normalizarData(b.dataPublicacao || b.dataCriacao)?.getTime() ?? 0;
                return timeB - timeA;
            })
        : [];

    return (
        <main className={styles.page}>
            {/* BREADCRUMB */}
            <nav className={styles.breadcrumb}>
                <Link to="/">Home</Link>
                <span className={styles.breadcrumb__separator}>&gt;</span>
                <span className={styles.breadcrumb__current}>{editorial}</span>
            </nav>

            {/* CABEÇALHO DO EDITORIAL */}
            <header className={styles.header}>
                <h1 className={styles.header__title}>{editorial}</h1>
                <p className={styles.header__description}>
                    Confira aqui as principais notícias sobre {editorial}: análises aprofundadas, tendências e informações relevantes.
                </p>
            </header>

            {/* LISTA DE NOTÍCIAS */}
            {editorialArticles.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    {editorialArticles.map((post) => {
                        const titulo = post.titulo || "Notícia sem título";
                        const subtitulo = post.subtitulo || "";
                        const chapeu =
                            post.chapeu ||
                            (Array.isArray(post.editoriais) ? post.editoriais[0]?.nome : undefined) ||
                            editorial;

                        const midias = Array.isArray(post.midias) ? post.midias : [];
                        const capaUrl = post.imagemCapa?.trim();
                        const midiaCapa = capaUrl
                            ? midias.find((m) => m.caminhoUrl?.trim() === capaUrl)
                            : midias[0];

                        const imagem =
                            capaUrl ||
                            midiaCapa?.caminhoUrl ||
                            post.imagemDestaque ||
                            editorialImgFallback;

                        const altImagem = midiaCapa?.altText?.trim() || titulo;

                        return (
                            <Link
                                key={post.id || post.slug}
                                to={`/noticia/${post.slug}`}
                                state={{ noticia: post }}
                                className={styles.card}
                            >
                                <img
                                    src={imagem}
                                    alt={altImagem}
                                    className={styles.card__image}
                                />

                                <div className={styles.card__content}>
                                    <span className={styles.card__kicker}>{chapeu}</span>
                                    <h2 className={styles.card__title}>{titulo}</h2>
                                    {subtitulo && (
                                        <p className={styles.card__subtitle}>{subtitulo}</p>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <p className={styles.empty}>Nenhuma notícia encontrada neste editorial.</p>
            )}
        </main>
    );
};

export default EditorialPage;
