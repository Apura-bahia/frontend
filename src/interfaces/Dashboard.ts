export interface DashboardMetric {
    label: string;
    value?: number;
}

export interface DashboardSummary {
    postagens?: number;
    midias?: number;
    usuarios?: number;
}

export type SecaoDashboard = "painel" | "noticias" | "usuarios";

export interface ItemMenuDashboard {
    id: SecaoDashboard | "midias" | "banners";
    label: string;
    disponivel: boolean;
}
