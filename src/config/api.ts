const API_URL_PADRAO = "http://localhost:8080";

export const API_BASE_URL = (
    import.meta.env.VITE_API_URL || API_URL_PADRAO
).replace(/\/+$/, "");

export const API_ENDPOINTS = {
    login: `${API_BASE_URL}/api/auth/login`,
    me: `${API_BASE_URL}/api/auth/me`,
    logout: `${API_BASE_URL}/api/auth/logout`,
    usuarios: `${API_BASE_URL}/usuarios`,
    usuarioPorId: (id: string | number) => `${API_BASE_URL}/usuarios/${id}`, // confirme a rota de PUT no Spring Boot
    articles: `${API_BASE_URL}/postagens`,
    articlePorId: (id: string | number) => `${API_BASE_URL}/postagens/${id}`, // só terá efeito quando criar GET/PUT/DELETE /{id}
    articlePorSlug: (slug: string) =>
        `${API_BASE_URL}/postagens/${encodeURIComponent(slug)}`,
    articleStatus: (id: string | number) =>
        `${API_BASE_URL}/postagens/${id}/status`,
    editoriais: `${API_BASE_URL}/editoriais`, // confirme a rota de GET/POST no Spring Boot
    midias: `${API_BASE_URL}/midias`,         // confirme a rota de GET no Spring Boot
    uploadAsset: `${API_BASE_URL}/assets/upload`,
    asset: (filename: string) => `${API_BASE_URL}/assets/${filename}`,
} as const;
