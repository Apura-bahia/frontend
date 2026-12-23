import { useLocation, useLoaderData, useParams, Link } from "react-router-dom";
import styles from "./Noticia.module.css";
import type Postagem from "../../interfaces/Postagem";

interface NoticiaLocationState {
    noticia?: Postagem;
}

const normalizarTexto = (valor?: string) =>
    String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase();

const normalizarData = (data?: string) => {
    if (!data) return 0;
    const dateObj = new Date(data.replace(" ", "T").split(".")[0]);
    return Number.isNaN(dateObj.getTime()) ? 0 : dateObj.getTime();
};

const formatarDataEHora = (dataString?: string) => {
    if (!dataString) return { data: "", hora: "" };

    const dataNormalizada = dataString.replace(" ", "T").split(".")[0];
    const dateObj = new Date(dataNormalizada);

    if (Number.isNaN(dateObj.getTime())) return { data: "", hora: "" };

    const formatadorData = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Bahia",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const formatadorHora = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Bahia",
        hour: "2-digit",
        minute: "2-digit",
    });

    return {
        data: formatadorData.format(dateObj), // Ex: "2 de outubro de 2026"
        hora: formatadorHora.format(dateObj).replace(":", "h"), // Ex: "01h26"
    };
};

const Noticia = () => {
    const location = useLocation();
    const { slug } = useParams<{ slug: string }>();
    const todasAsPostagens = useLoaderData() as Postagem[] | null | undefined;

    const noticiaState = (location.state as NoticiaLocationState | null)?.noticia;
    const noticiaBruta: Postagem | undefined =
        noticiaState ??
        (Array.isArray(todasAsPostagens)
            ? todasAsPostagens.find((post) => post.slug === slug)
            : undefined);

    if (!noticiaBruta) {
        return (
            <main className={styles.page__container} style={{ textAlign: "center", padding: "4rem" }}>
                <h2>Notícia não encontrada.</h2>
                <Link to="/">Voltar à página inicial</Link>
            </main>
        );
    }

    const titulo = noticiaBruta.titulo || "Notícia não encontrada";

    const editorialPrincipal = Array.isArray(noticiaBruta.editoriais)
        ? noticiaBruta.editoriais[0]
        : undefined;
    const editorialNome = editorialPrincipal?.nome || "Geral";
    const editorialSlug = editorialPrincipal?.slug || "geral";
    const chapeu = noticiaBruta.chapeu || editorialNome;
    const subtitulo = noticiaBruta.subtitulo || "";
    const conteudo = noticiaBruta.conteudo || "<p>Conteúdo indisponível.</p>";

    const dataPublicacao = noticiaBruta.dataPublicacao || noticiaBruta.dataCriacao;
    const dataFormatada = formatarDataEHora(dataPublicacao);

    const usuarios = Array.isArray(noticiaBruta.usuarios) ? noticiaBruta.usuarios : [];
    const primeiroAutor = usuarios[0];
    const nomeAutor =
        usuarios.length > 0
            ? usuarios
                .map((u) => [u.nome, u.sobrenome].filter(Boolean).join(" "))
                .join(", ")
            : noticiaBruta.authorName || "Redação Apura";

    const fotoAutor =
        primeiroAutor?.fotoUrl ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(nomeAutor)}&background=0A3622&color=fff`;

    const midias = Array.isArray(noticiaBruta.midias) ? noticiaBruta.midias : [];
    const capaUrl = noticiaBruta.imagemCapa?.trim();
    const midiaCapa = capaUrl
        ? midias.find((m) => m.caminhoUrl?.trim() === capaUrl) ?? midias[0]
        : midias[0];

    const imagemCerta =
        capaUrl ||
        midiaCapa?.caminhoUrl ||
        noticiaBruta.imagemDestaque;

    const fonteMidia = midiaCapa?.autor?.trim()
        ? `Fonte: ${midiaCapa.autor.trim()}`
        : "Fonte: Divulgação";

    const legenda = midiaCapa?.legenda?.trim()
        ? `${midiaCapa.legenda.trim()} (${fonteMidia})`
        : fonteMidia;

    const intertitulos = Array.isArray(noticiaBruta.intertitulos)
        ? [...noticiaBruta.intertitulos].sort(
            (a, b) => (a.posicao ?? 0) - (b.posicao ?? 0)
        )
        : [];

    const ultimasNoticias = Array.isArray(todasAsPostagens)
        ? todasAsPostagens
            .filter(
                (post) =>
                    normalizarTexto(post.status) === "PUBLICADA" &&
                    post.titulo !== titulo &&
                    post.slug !== noticiaBruta.slug
            )
            .sort(
                (a, b) =>
                    normalizarData(b.dataPublicacao || b.dataCriacao) -
                    normalizarData(a.dataPublicacao || a.dataCriacao)
            )
            .slice(0, 4)
        : [];

    return (
        <main className={styles.page__container}>
            {/* 1. BREADCRUMB */}
            <nav className={styles.breadcrumb}>
                <Link to="/">Home</Link>
                <span className={styles.breadcrumb__separator}>&gt;</span>
                <Link to={`/${editorialSlug}`}>{editorialNome}</Link>
            </nav>

            {/* 2. CABEÇALHO FULL-WIDTH */}
            <header className={styles.article__header}>
                <span className={styles.article__kicker}>{chapeu}</span>
                <h1 className={styles.article__title}>{titulo}</h1>
                {subtitulo && <h2 className={styles.article__subtitle}>{subtitulo}</h2>}

                <div className={styles.article__meta}>
                    <div className={styles.meta__author}>
                        <img src={fotoAutor} alt={`Avatar de ${nomeAutor}`} />
                        <span>Por {nomeAutor}</span>
                    </div>
                    {dataFormatada.data && (
                        <div className={styles.meta__date}>
                            <span>
                                Publicado em {dataFormatada.data} às {dataFormatada.hora}
                            </span>
                        </div>
                    )}
                </div>
            </header>

            {/* 3. GRID DE CONTEÚDO */}
            <article className={styles.article__grid}>
                <div className={styles.article__main}>
                    <figure className={styles.article__image__wrapper}>
                        {imagemCerta && (
                            <img
                                src={imagemCerta}
                                alt={midiaCapa?.altText?.trim() || titulo}
                                className={styles.article__image}
                            />
                        )}
                        <figcaption className={styles.article__caption}>{legenda}</figcaption>
                    </figure>

                    <div className={styles.article__body}>
                        <div dangerouslySetInnerHTML={{ __html: conteudo }} />

                        {intertitulos.length > 0 && (
                            <section>
                                {intertitulos.map((item) => (
                                    <div key={item.id ?? item.posicao}>
                                        {item.titulo && (
                                            <h3 style={{ fontWeight: "bold" }}>
                                                {item.titulo}
                                            </h3>
                                        )}
                                        {item.descricao && (
                                            <p style={{ fontWeight: "normal" }}>
                                                {item.descricao}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </section>
                        )}
                    </div>
                </div>

                <aside className={styles.article__sidebar}>
                    {ultimasNoticias.length > 0 && (
                        <div className={styles.sidebar__latest}>
                            <h3 className={styles.sidebar__latest__title}>Últimas Notícias</h3>
                            <div className={styles.sidebar__latest__list}>
                                {ultimasNoticias.map((post) => {
                                    const postImg =
                                        post.imagemCapa ||
                                        post.imagemDestaque ||
                                        "placeholder.jpg";
                                    const postTitulo = post.titulo || "Sem título";
                                    return (
                                        <Link
                                            key={post.id || post.slug}
                                            to={`/noticia/${post.slug}`}
                                            state={{ noticia: post }}
                                            className={styles.sidebar__latest__card}
                                        >
                                            <img
                                                src={postImg}
                                                alt={postTitulo}
                                                className={styles.sidebar__latest__img}
                                            />
                                            <h4 className={styles.sidebar__latest__cardTitle}>
                                                {postTitulo}
                                            </h4>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </aside>
            </article>
        </main>
    );
};

export default Noticia;
