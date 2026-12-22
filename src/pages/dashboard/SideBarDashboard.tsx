import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthController } from "../../controllers/AuthController";
import type { AuthenticatedUser } from "../../interfaces/Auth";
import type { ItemMenuDashboard, SecaoDashboard } from "../../interfaces/Dashboard";
import styles from "../../pages/dashboard/Dashboard.module.css";

export const ITENS_MENU: ItemMenuDashboard[] = [
    { id: "painel", label: "Painel da redação" },
    { id: "noticias", label: "Notícias" },
    { id: "usuarios", label: "Usuários" },
    { id: "midias", label: "Mídias" },
    { id: "perfil", label: "Meu perfil" },
];

interface Props {
    usuario: AuthenticatedUser;
    ativo?: SecaoDashboard;
    onSelecionar: (secao: SecaoDashboard) => void;
}

const SidebarDashboard = ({ usuario, ativo, onSelecionar }: Props) => {
    const navegar = useNavigate();
    const [saindo, setSaindo] = useState(false);
    const nomeUsuario = usuario.nome || usuario.email || "Administrador";

    const sair = async () => {
        setSaindo(true);
        try {
            await AuthController.logout();
            navegar("/login", { replace: true });
        } finally {
            setSaindo(false);
        }
    };

    return (
        <aside className={styles.sidebar} aria-label="Menu administrativo">
            <div>
                <div className={styles.brand}>Apura Bahia</div>
                <nav>
                    <ul className={styles.menu}>
                        {ITENS_MENU.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    className={ativo === item.id ? styles.active : ""}
                                    aria-current={ativo === item.id ? "page" : undefined}
                                    onClick={() => onSelecionar(item.id)}
                                >
                                    {item.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
            <div className={styles.sidebarFooter}>
                <div className={styles.sidebarUser}>
                    <strong>{nomeUsuario}</strong>
                    {usuario.email && <span>{usuario.email}</span>}
                </div>
                <Link to="/" className={styles.portalLink}>Ver portal</Link>
                <button type="button" className={styles.logoutButton} onClick={sair} disabled={saindo}>
                    {saindo ? "Saindo..." : "Sair"}
                </button>
            </div>
        </aside>
    );
};

export default SidebarDashboard;