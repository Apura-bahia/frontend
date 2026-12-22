import { useState, type SyntheticEvent } from "react";
import CardForm from "../../components/layout/cards/CardForm";
import ContainerInput from "../../components/layout/containerInput/ContainerInput";
import Button from "../../components/ui/buttons/Button";
import Form from "../../components/ui/form/Form";
import Label from "../../components/ui/label/Label";
import MidiaInput from "../../components/ui/midiaInput/MidiaInput";
import SelectInput from "../../components/ui/selectInput/SelectInput";
import TextArea from "../../components/ui/textArea/TextArea";
import TextInput from "../../components/ui/textInput/TextInput";
import { UsuarioController, UsuarioRequestError } from "../../controllers/UsuarioController";

const cargos = [
    { id: "JORNALISTA", nome: "Jornalista" },
    { id: "EDITOR_CHEFE", nome: "Editor Chefe" },
];

interface CadastrarUsuarioPageProps {
    embutido?: boolean;
    onUsuarioCadastrado?: () => void;
    onCancelar?: () => void;
}

const CadastrarUsuarioPage = ({
    embutido = false,
    onUsuarioCadastrado,
    onCancelar,
}: CadastrarUsuarioPageProps) => {
    const [estaEnviando, setEstaEnviando] = useState(false);
    const [mensagemErro, setMensagemErro] = useState("");
    const [mensagemSucesso, setMensagemSucesso] = useState("");

    const submitForm = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);

        setMensagemErro("");
        setMensagemSucesso("");
        setEstaEnviando(true);

        try {
            const arquivoFoto = formData.get("fotoUrl");
            const fotoUrl =
                arquivoFoto instanceof File && arquivoFoto.size > 0
                    ? await UsuarioController.uploadFoto(arquivoFoto)
                    : "";

            await UsuarioController.cadastrar({
                nome: String(formData.get("nome") ?? "").trim(),
                sobrenome: String(formData.get("sobrenome") ?? "").trim(),
                email: String(formData.get("email") ?? "").trim(),
                senha: String(formData.get("senha") ?? ""),
                biografia: String(formData.get("biografia") ?? "").trim(),
                fotoUrl,
                cargo: String(formData.get("cargo") ?? ""),
            });

            setMensagemSucesso("Usuário cadastrado com sucesso.");
            form.reset();
            onUsuarioCadastrado?.();
        } catch (error) {
            setMensagemErro(
                error instanceof UsuarioRequestError
                    ? error.message
                    : "Não foi possível concluir o cadastro.",
            );
        } finally {
            setEstaEnviando(false);
        }
    };

    const conteudoFormulario = (
        <CardForm titleHeader="Cadastrar Usuário">
            <Form onSubmit={submitForm}>
                <ContainerInput>
                    <Label description="Nome" htmlFor="nome" />
                    <TextInput id="nome" name="nome" type="text" autoComplete="given-name" required />
                </ContainerInput>

                <ContainerInput>
                    <Label description="Sobrenome" htmlFor="sobrenome" />
                    <TextInput id="sobrenome" name="sobrenome" type="text" autoComplete="family-name" required />
                </ContainerInput>

                <ContainerInput>
                    <Label description="E-mail" htmlFor="email" />
                    <TextInput id="email" name="email" type="email" autoComplete="email" required />
                </ContainerInput>

                <ContainerInput>
                    <Label description="Senha" htmlFor="senha" />
                    <TextInput id="senha" name="senha" type="password" autoComplete="new-password" required />
                </ContainerInput>

                <ContainerInput>
                    <Label description="Biografia" htmlFor="biografia" />
                    <TextArea id="biografia" name="biografia" rows={5} />
                </ContainerInput>

                <ContainerInput>
                    <Label description="Foto de perfil" htmlFor="fotoUrl" />
                    <MidiaInput id="fotoUrl" name="fotoUrl" type="file" accept="image/*" required />
                </ContainerInput>

                <ContainerInput>
                    <Label description="Cargo" htmlFor="cargo" />
                    <SelectInput data={cargos} name="cargo" id="cargo" required />
                </ContainerInput>

                {mensagemErro && <p role="alert">{mensagemErro}</p>}
                {mensagemSucesso && <p role="status">{mensagemSucesso}</p>}

                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Button
                        description={estaEnviando ? "Cadastrando..." : "Cadastrar usuário"}
                        type="submit"
                        disabled={estaEnviando}
                    />
                    {onCancelar && (
                        <button
                            type="button"
                            onClick={onCancelar}
                            style={{
                                border: "1px solid var(--color-border)",
                                borderRadius: "0.8rem",
                                padding: "0.85rem 1.2rem",
                                background: "transparent",
                                color: "var(--color-primary)",
                                font: "inherit",
                                fontWeight: 700,
                                cursor: "pointer",
                            }}
                        >
                            Fechar
                        </button>
                    )}
                </div>
            </Form>
        </CardForm>
    );

    if (embutido) {
        return conteudoFormulario;
    }

    return <section className="pages__section">{conteudoFormulario}</section>;
};

export default CadastrarUsuarioPage;
