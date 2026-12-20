const API_URL_PADRAO = "http://localhost:8080";

export const API_BASE_URL = (
    import.meta.env.VITE_API_URL || API_URL_PADRAO
).replace(/\/+$/, "");

export const API_ENDPOINTS = {
    login: `${API_BASE_URL}/api/auth/login`,
    me: `${API_BASE_URL}/api/auth/me`,
    logout: `${API_BASE_URL}/api/auth/logout`,
    usuarios: `${API_BASE_URL}/usuarios`,
    articles: `${API_BASE_URL}/items/articles`,
    uploadAsset: `${API_BASE_URL}/assets/upload`,
    asset: (filename: string) => `${API_BASE_URL}/assets/${filename}`,
} as const;
