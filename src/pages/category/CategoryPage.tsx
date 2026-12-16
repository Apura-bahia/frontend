import { useLoaderData, Link } from "react-router-dom";
import type Postagem from "../../interfaces/Postagem";
import styles from "./CategoryPage.module.css";
import editorialImgFallback from "../../assets/imgs/Futebol-da-Formacao-a-Competicao.jpg";

interface CategoryPageProps {
    category: string;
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

const obterAlvosCategoria = (catNormalizada: string): string[] => {
    if (catNormalizada === "ESPORTE" || catNormalizada === "ESPORTES") {
        return ["ESPORTE", "ESPORTES"];
    }
    if (catNormalizada === "MUNICIPIOS" || catNormalizada === "MUNICIPIO") {
        return ["MUNICIPIOS", "MUNICIPIO", "CAMACARI", "SALVADOR"];
    }
    return [catNormalizada];
};

const CategoryPage = ({ category }: CategoryPageProps) => {
    const postagens = useLoaderData() as Postagem[] | null | undefined;

    const catProcurada = normalizarTexto(category);
    const alvosCategoria = obterAlvosCategoria(catProcurada);

    const categoryArticles = Array.isArray(postagens)
        ? postagens
              .filter((post) => {
                  if (
                      catProcurada === "ULTIMAS NOTICIAS" ||
                      catProcurada === "ULTIMASNOTICIAS"
                  ) {
                      return true;
                  }

                  if (Array.isArray(post.editoriais) && post.editoriais.length > 0) {
                      return post.editoriais.some(
                          (ed) =>
                              alvosCategoria.includes(normalizarTexto(ed.slug)) ||
                              alvosCategoria.includes(normalizarTexto(ed.nome))
                      );
                  }

                  const catFallback = post.categoria || post.chapeu || "";
                  return alvosCategoria.includes(normalizarTexto(catFallback));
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
                <span className={styles.breadcrumb__current}>{category}</span>
            </nav>

            {/* CABEÇALHO DA CATEGORIA */}
            <header className={styles.header}>
                <h1 className={styles.header__title}>{category}</h1>
                <p className={styles.header__description}>
                    Confira aqui as principais notícias sobre {category}: análises aprofundadas, tendências e informações relevantes.
                </p>
            </header>

            {/* LISTA DE NOTÍCIAS */}
            {categoryArticles.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    {categoryArticles.map((post) => {
                        const titulo = post.titulo || "Notícia sem título";
                        const subtitulo = post.subtitulo || "";
                        const chapeu =
                            post.chapeu ||
                            post.editoriais?.[0]?.nome ||
                            (typeof post.categoria === "string" ? post.categoria : undefined) ||
                            category;

                        const midiaCapa =
                            post.midias?.find((m) => m.isCapa) ??
                            post.midias?.find((m) => m.caminhoUrl === post.imagemCapa);

                        const imagem =
                            post.imagemCapa ||
                            midiaCapa?.caminhoUrl ||
                            post.imagemDestaque ||
                            editorialImgFallback;

                        const altImagem = midiaCapa?.altText || titulo;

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
                <p className={styles.empty}>Nenhuma notícia encontrada nesta categoria.</p>
            )}
        </main>
    );
};

export default CategoryPage;