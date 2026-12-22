import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { MidiaController } from "../../controllers/MidiaController";
import UsuarioController from "../../controllers/UsuarioController";
import type { AuthenticatedUser } from "../../interfaces/Auth";
import type { AtualizarUsuarioRequest } from "../../interfaces/Usuario";
import styles from "../postagem/CadastroPostagem.module.css";

interface MeuPerfilFormProps {
    usuario: AuthenticatedUser;
    onPerfilAtualizado: () => void;
    onCancelar?: () => void;
}

const MeuPerfilForm = ({
    usuario,
    onPerfilAtualizado,
    onCancelar,
}: MeuPerfilFormProps) => {
    const [nome, setNome] = useState(usuario.nome ?? "");
    const [sobrenome, setSobrenome] = useState(usuario.sobrenome ?? "");
    const [email, setEmail] = useState(usuario.email ?? "");
    const [biografia, setBiografia] = useState(usuario.biografia ?? "");
    const [fotoUrl, setFotoUrl] = useState(usuario.fotoUrl ?? "");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [arquivoFoto, setArquivoFoto] = useState<File | null>(null);

    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    useEffect(() => {
        setNome(usuario.nome ?? "");
        setSobrenome(usuario.sobrenome ?? "");
        setEmail(usuario.email ?? "");
        setBiografia(usuario.biografia ?? "");
        setFotoUrl(usuario.fotoUrl ?? "");
    }, [usuario]);

    const aoSelecionarFoto = (event: ChangeEvent<HTMLInputElement>) => {
        setArquivoFoto(event.target.files?.[0] ?? null);
        setErro("");
        setSucesso("");
    };

    const enviar = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErro("");
        setSucesso("");

        if (!usuario.id) {
            setErro("Não foi possível identificar o ID do usuário logado.");
            return;
        }

        if (!nome.trim()) {
            setErro("Informe seu nome.");
            return;
        }

        if (!email.trim() || !email.includes("@")) {
            setErro("Informe um e-mail válido.");
            return;
        }

        if (novaSenha && novaSenha !== confirmarSenha) {
            setErro("A confirmação de senha não confere.");
            return;
        }

        setSalvando(true);

        try {
            let urlFinalFoto = fotoUrl.trim();
            if (arquivoFoto) {
                urlFinalFoto = await MidiaController.enviarArquivo(arquivoFoto);
            }

            const payload: AtualizarUsuarioRequest = {
                nome: nome.trim(),
                sobrenome: sobrenome.trim() || undefined,
                email: email.trim(),
                biografia: biografia.trim() || undefined,
                fotoUrl: urlFinalFoto || undefined,
            };

            if (novaSenha.trim()) {
                payload.senha = novaSenha.trim();
            }

            await UsuarioController.atualizar(usuario.id, payload);

            setFotoUrl(urlFinalFoto);
            setArquivoFoto(null);
            setNovaSenha("");
            setConfirmarSenha("");
            setSucesso("Perfil atualizado com sucesso!");
            onPerfilAtualizado();
        } catch (error) {
            setErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível atualizar seu perfil.",
            );
        } finally {
            setSalvando(false);
        }
    };

    return (
        <section className={styles.card} aria-labelledby="meu-perfil-title">
            <div className={styles.heading}>
                <div>
                    <span className={styles.eyebrow}>Conta</span>
                    <h2 id="meu-perfil-title">Editar meu perfil</h2>
                </div>
                {usuario.cargo && <span className={styles.badge}>{usuario.cargo}</span>}
            </div>

            <form className={styles.form} onSubmit={enviar} noValidate>
                <div className={styles.grid}>
                    <label className={styles.field}>
                        <span>Nome</span>
                        <input
                            type="text"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Sobrenome</span>
                        <input
                            type="text"
                            value={sobrenome}
                            onChange={(e) => setSobrenome(e.target.value)}
                        />
                    </label>

                    <label className={styles.fieldFull}>
                        <span>E-mail</span>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </label>

                    <label className={styles.fieldFull}>
                        <span>Biografia</span>
                        <textarea
                            rows={4}
                            value={biografia}
                            onChange={(e) => setBiografia(e.target.value)}
                            placeholder="Resumo editorial que aparece nas matérias"
                        />
                    </label>

                    <label className={styles.fieldFull}>
                        <span>Foto de perfil</span>
                        <input type="file" accept="image/*" onChange={aoSelecionarFoto} />
                        {fotoUrl && (
                            <small className={styles.helperText}>Foto atual: {fotoUrl}</small>
                        )}
                    </label>

                    <label className={styles.field}>
                        <span>Nova senha (opcional)</span>
                        <input
                            type="password"
                            value={novaSenha}
                            onChange={(e) => setNovaSenha(e.target.value)}
                            placeholder="Deixe em branco para manter a atual"
                            autoComplete="new-password"
                        />
                    </label>

                    <label className={styles.field}>
                        <span>Confirmar nova senha</span>
                        <input
                            type="password"
                            value={confirmarSenha}
                            onChange={(e) => setConfirmarSenha(e.target.value)}
                            placeholder="Repita a nova senha"
                            autoComplete="new-password"
                        />
                    </label>
                </div>

                {erro && (
                    <p className={styles.error} role="alert">
                        {erro}
                    </p>
                )}
                {sucesso && (
                    <p className={styles.success} role="status">
                        {sucesso}
                    </p>
                )}

                <div className={styles.actions}>
                    {onCancelar && (
                        <button type="button" className={styles.secondary} onClick={onCancelar}>
                            Fechar
                        </button>
                    )}
                    <button type="submit" className={styles.primary} disabled={salvando}>
                        {salvando ? "Salvando..." : "Salvar alterações"}
                    </button>
                </div>
            </form>
        </section>
    );
};

export default MeuPerfilForm;
