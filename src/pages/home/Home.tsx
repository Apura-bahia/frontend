import { useLoaderData, useNavigation } from "react-router";
import styles from "./Home.module.css";
import type Postagem from "../../interfaces/Postagem";
import Editorial from "../../components/editorial/Editorial";
import Parceria from "../../components/parceria/Parceria";
import EditorialSkeleton from "../../components/editorialSkeleton/EditorialSkeleton";

const normalizarTexto = (valor?: string) =>
    (valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

const obterTimestamp = (post: Postagem) => {
    const data = post.dataPublicacao || post.dataCriacao;
    if (!data) return 0;
    const time = new Date(data.replace(" ", "T")).getTime();
    return Number.isNaN(time) ? 0 : time;
};

const isPublicada = (post: Postagem) =>
    normalizarTexto(post.status) === "publicada";

const Home = () => {
    const postagens = useLoaderData() as Postagem[] | null | undefined;
    const navigation = useNavigation();

    if (navigation.state === "loading") {
        return (
            <main>
                <section className={`${styles.home__section} ${styles.page}`}>
                    <EditorialSkeleton />
                    <EditorialSkeleton />
                    <EditorialSkeleton />
                </section>
            </main>
        );
    }

    if (!postagens || !Array.isArray(postagens)) {
        return (
            <main>
                <section className={`${styles.home__section} ${styles.page}`}>
                    <Parceria />
                    <div style={{ textAlign: "center", padding: "4rem 1rem", width: "100%" }}>
                        <h2>Ops! Não foi possível carregar as notícias.</h2>
                        <p>Estamos enfrentando uma instabilidade temporária. Tente recarregar a página.</p>
                    </div>
                </section>
            </main>
        );
    }

    const postagensPublicadas = postagens
        .filter(isPublicada)
        .sort((a, b) => obterTimestamp(b) - obterTimestamp(a));

    const getPostagensPorEditorial = (...slugsOuNomes: string[]) => {
        const alvos = slugsOuNomes.map(normalizarTexto);

        return postagensPublicadas
            .filter(
                (post) =>
                    Array.isArray(post.editoriais) &&
                    post.editoriais.some(
                        (ed) =>
                            alvos.includes(normalizarTexto(ed.slug)) ||
                            alvos.includes(normalizarTexto(ed.nome)),
                    ),
            )
            .slice(0, 5);
    };

    const artigosEconomia = getPostagensPorEditorial("economia");
    const artigosEsporte = getPostagensPorEditorial("esporte", "esportes");
    const artigosMunicipios = getPostagensPorEditorial("municipios", "camacari", "salvador");
    const artigosEntretenimento = getPostagensPorEditorial("entretenimento");
    const artigosGeral = getPostagensPorEditorial("geral");
    const artigosPolitica = getPostagensPorEditorial("politica");

    return (
        <main>
            <section className={`${styles.home__section} ${styles.page}`}>
                <Editorial
                    articles={postagensPublicadas.slice(0, 5)}
                    corFundo="transparent"
                    temaEscuro={false}
                    linkEditorial="/ultimasNoticias"
                />

                <Parceria />

                <Editorial
                    articles={artigosEconomia}
                    tituloSecao="Economia"
                    corFundo="#0A3622"
                    temaEscuro={true}
                    linkEditorial="/economia"
                />

                <Editorial
                    articles={artigosEsporte}
                    tituloSecao="Esporte"
                    corFundo="#112A46"
                    temaEscuro={true}
                    linkEditorial="/esporte"
                />

                <Editorial
                    articles={artigosMunicipios}
                    tituloSecao="Municípios"
                    corFundo="#1d3536"
                    temaEscuro={true}
                    linkEditorial="/municipios"
                />

                <Editorial
                    articles={artigosEntretenimento}
                    tituloSecao="Entretenimento"
                    corFundo="#3b1b42"
                    temaEscuro={true}
                    linkEditorial="/entretenimento"
                />

                <Editorial
                    articles={artigosGeral}
                    tituloSecao="Geral"
                    corFundo="#222222"
                    temaEscuro={true}
                    linkEditorial="/geral"
                />

                <Editorial
                    articles={artigosPolitica}
                    tituloSecao="Política"
                    corFundo="#ffffff"
                    temaEscuro={false}
                    linkEditorial="/politica"
                />
            </section>
        </main>
    );
};

export default Home;
