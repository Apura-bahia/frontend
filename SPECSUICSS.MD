# UI & CSS Modules Spec — Form Controls

## Regras obrigatórias
1. Não alterar arquivos existentes (`index.css`, `TextInput.module.css`, `TextArea.module.css`) a menos que seja explicitamente solicitado.
2. Seguir abordagem **mobile-first** e usar exclusivamente CSS custom properties já declaradas em `index.css` (`--color-*`, `--radius-*`, `--shadow-*`, `--space-*`). Não inventar novos tokens sem aprovação.
3. Manter a convenção de classes em `kebab-case` com duplo underscore (`__`) para partes e duplo hífen (`--`) para modificadores (`--error`, `--compact`).
4. Preservar acessibilidade nativa (`<label htmlFor>`, `:focus-visible`, `aria-invalid`, estados `:disabled` com alto contraste e `prefers-reduced-motion`).
5. Preferir componentes React + TypeScript tipados estendendo atributos HTML nativos (`SelectHTMLAttributes<HTMLSelectElement>`, etc.) com alta reutilização e sem dependências externas.

## Prompts base prontos para o Copilot
- **Novo controle de formulário:** "Seguindo `.github/copilot-instructions.md`, `TextInput.module.css` e `index.css`, crie `<NomeDoComponente>` e `<NomeDoComponente>.module.css` mantendo altura mínima acessível, `:hover:not(:disabled)`, `:focus-visible` com `--shadow-control` e suporte a `errorMessage`."
- **Variação de tamanho/estado:** "Adicione apenas um modificador opcional em `<Arquivo>.module.css` usando os tokens existentes em `index.css`, sem alterar o comportamento padrão nem outros arquivos."
- **Revisão de consistência:** "Audite `<Arquivo>.module.css` contra `index.css` e `TextInput.module.css` para apontar valores hardcoded que deveriam usar variáveis CSS ou falhas de foco/acessibilidade."