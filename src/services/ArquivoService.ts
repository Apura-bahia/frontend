import type { Midia } from "../interfaces/Midia";

const API_URL = import.meta.env.VITE_API_URL;

export async function uploadImagem(file: File, altText?: string, token?: string): Promise<Midia> {
    const formData = new FormData();
    formData.append("file", file);
    if (altText?.trim()) {
        formData.append("altText", altText.trim());
    }

    const response = await fetch(`${API_URL}/api/midias/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
    });

    if (!response.ok) {
        const erro = await response.text();
        throw new Error(erro || "Falha ao enviar a imagem.");
    }

    // O backend já subiu no R2 e persistiu no MySQL; caminhoUrl já vem pronta
    return response.json();
}
