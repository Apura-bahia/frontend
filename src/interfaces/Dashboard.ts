export interface DashboardMetric {
    label: string;
    value?: number;
}

export interface DashboardSummary {
    postagens?: number;
    midias?: number;
    usuarios?: number;
}

export type SecaoDashboard = "painel" | "noticias" | "usuarios" | "midias" | "perfil";

export interface ItemMenuDashboard {
    id: SecaoDashboard;
    label: string;
}
