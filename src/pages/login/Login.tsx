import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import CardForm from "../../components/layout/cards/CardForm";
import ContainerInput from "../../components/layout/containerInput/ContainerInput";
import Button from "../../components/ui/buttons/Button";
import Form from "../../components/ui/form/Form";
import ImgElement from "../../components/ui/imgElement/ImgElement";
import Label from "../../components/ui/label/Label";
import TextInput from "../../components/ui/textInput/TextInput";
import {
    LoginController,
    LoginRequestError,
    LoginValidationError,
} from "../../controllers/LoginController";
import type LoginCredentials from "../../interfaces/Login";
import logo from "../../assets/imgs/APURA BAHIA - MARCA - HORIZONTAL - SLOGAN - LARANJA.svg";
import styles from "./Login.module.css";

const Login = () => {
    const navegar = useNavigate();
    const [credenciais, setCredenciais] = useState<LoginCredentials>({
        email: "",
        senha: "",
    });
    const [mensagemErro, setMensagemErro] = useState("");
    const [estaEnviando, setEstaEnviando] = useState(false);
    const emailRef = useRef<HTMLInputElement>(null);
    const controladorRef = useRef<AbortController | null>(null);

    useEffect(() => {
        return () => controladorRef.current?.abort();
    }, []);

    const atualizarCampo = (campo: keyof LoginCredentials, valor: string) => {
        setCredenciais((estadoAtual) => ({ ...estadoAtual, [campo]: valor }));
        setMensagemErro("");
    };

    const submitForm = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMensagemErro("");
        setEstaEnviando(true);
        controladorRef.current?.abort();

        const controlador = new AbortController();
        controladorRef.current = controlador;

        try {
            await LoginController.autenticar(credenciais, controlador.signal);
            navegar("/dashboard");
        } catch (error: unknown) {
            if (error instanceof DOMException && error.name === "AbortError") {
                return;
            }
            if (error instanceof LoginValidationError && !credenciais.email.trim()) {
                emailRef.current?.focus();
            }
            if (error instanceof LoginRequestError || error instanceof LoginValidationError) {
                setMensagemErro(error.message);
            } else {
                setMensagemErro("Não foi possível concluir o login.");
            }
        } finally {
            if (!controlador.signal.aborted) {
                setEstaEnviando(false);
            }
        }
    };

    return (
        <section className="pages__section">
            <CardForm
                titleHeader="Acesse sua conta"
                childrenImg={
                    <ImgElement
                        src={logo}
                        alt="Apura Bahia"
                        width={360}
                        height={203}
                        className={styles.section__login__card__img}
                    />
                }
            >
                <Form onSubmit={submitForm} noValidate>
                    <ContainerInput className={styles.section__login__field}>
                        <Label description="E-mail" htmlFor="email" />
                        <TextInput
                            ref={emailRef}
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            value={credenciais.email}
                            onChange={(event) => atualizarCampo("email", event.target.value)}
                            aria-invalid={Boolean(mensagemErro)}
                            required
                        />
                    </ContainerInput>

                    <ContainerInput className={styles.section__login__field}>
                        <Label description="Senha" htmlFor="senha" />
                        <TextInput
                            id="senha"
                            name="senha"
                            type="password"
                            autoComplete="current-password"
                            value={credenciais.senha}
                            onChange={(event) => atualizarCampo("senha", event.target.value)}
                            aria-invalid={Boolean(mensagemErro)}
                            required
                        />
                    </ContainerInput>

                    {mensagemErro && (
                        <p className={styles.error} role="alert">
                            {mensagemErro}
                        </p>
                    )}

                    <Button
                        description={estaEnviando ? "Entrando..." : "Entrar"}
                        type="submit"
                        size="large"
                        disabled={estaEnviando}
                        className={styles.section__login__submit}
                    />
                </Form>

                <Link to="/cadastrar-usuario" className={styles.section__login__recovery}>
                    Cadastrar-se
                </Link>
            </CardForm>
        </section>
    );
};

export default Login;
