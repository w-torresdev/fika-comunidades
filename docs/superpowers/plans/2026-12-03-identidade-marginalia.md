# Identidade "Marginália" — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir a identidade visual atual pela Marginália (papel, tinta azul, margem vermelha, marca-texto, orelhas, fitilho), com um kit de componentes reutilizáveis e todas as telas existentes migradas.

**Architecture:** Primeiro os tokens Tailwind v4 em `globals.css` e os utilitários CSS. Depois os componentes em `src/components/ui/` e uma página de referência `/dev/kit`. Por último, a migração tela a tela. Os efeitos são CSS puro, e a lógica pura (progresso e rótulo de spoiler) fica em `src/lib/` com testes em vitest.

**Tech Stack:** Next.js 16.5 (App Router, Cache Components), React 19, Tailwind 4.3, next/font/google, vitest.

**Spec:** `docs/superpowers/specs/2026-12-03-identidade-marginalia-design.md`

## Global Constraints

- Tokens (valores exatos): `paper #f7f2e7`, `paper-raised #fffdf7`, `paper-shade #efe7d6`, `rule #e1d8c4`, `ink-strong #1d2433`, `ink #23408e`, `ink-soft #4a5164`, `ink-faint #7a6f5c` (escurecer se falhar AA), `margin #c44840`, `highlighter #fcd34d`, `highlighter-soft #fde68a`.
- Proibidos depois da migração: `bg-background`, `surface`, `surface-subtle`, `foreground`, `accent`, `accent-soft`, `sage`, `sage-soft`, `border-warm`, `ink-muted`, `font-mono` e `#hex` em `.tsx`.
- Fontes: Newsreader (serif), Plus Jakarta Sans (sans), Caveat 500/700 (`--font-hand`). A Geist Mono é removida.
- `MarginNote` e `Highlight` animado só em vitrine (home, `/u/[username]`), com no máximo 2 `MarginNote` por tela.
- `prefers-reduced-motion`: sem transições, estado final visível.
- `SpoilerVeil` nunca recebe o conteúdo escondido.
- Logo: mesmo SVG, traço `ink-strong`, fitilho e ponto em `margin`.

## Review Focus

1. **Navegador sem `animation-timeline`** (Firefox/Safari antigos): o marca-texto aparece já pintado. Coberto pela regra CSS `@supports not (animation-timeline: view())` na Task 1.
2. **Tela estreita (<640px)**: a linha de margem a 12px não sobrepõe texto e as `MarginNote` não estouram horizontalmente. Verificação manual na Task 6.
3. **Total de páginas zero ou desconhecido e página atual maior que o total**: `ReadingProgress` não quebra. Teste em `readingProgress` na Task 2.
4. **Spoiler marcado só por capítulo, ou genérico sem marcador**: o rótulo continua fazendo sentido. Teste em `spoilerMarkerLabel` na Task 2.
5. **Regressão de token antigo** em arquivo novo: o teste `design-tokens.test.ts` (Task 5) varre `src/` e falha.

---

### Task 1: Tokens, fontes e utilitários CSS

**Files:**
- Modify: `src/app/globals.css` (substituir tudo)
- Modify: `src/app/layout.tsx` (fontes: remover Geist_Mono, adicionar Caveat `weight: ["500","700"]`, `variable: "--font-caveat"`)

**Produces:** classes Tailwind `bg-paper`, `bg-paper-raised`, `bg-paper-shade`, `border-rule`, `text-ink-strong`, `text-ink`, `text-ink-soft`, `text-ink-faint`, `text-margin`, `bg-highlighter`, `font-serif`, `font-sans`, `font-hand`. Utilitários CSS: `.paper-texture`, `.margin-rule` (pseudo-elemento da linha vertical: `left: 12px` em <640px e `left: 64px` em ≥640px; o pai precisa de `position: relative`), `.highlight` (marca-texto, animado com `animation-timeline: view()` e estático com `.highlight-static`), `.page-stack`, `.dog-ear` (cresce de 22px para 34px em `.group:hover`), `.drop-cap`, `.spoiler-hatch`, `.book-cover-shadow` (mantido, com os tokens novos). Bloco `@media (prefers-reduced-motion: reduce)` zerando transições e animações.

- [ ] Step 1: Reescrever `globals.css` com os tokens do Global Constraints em `:root` + `@theme inline`, mais os utilitários acima.
- [ ] Step 2: Ajustar as fontes em `layout.tsx`; o `body` recebe `bg-paper text-ink-strong paper-texture`.
- [ ] Step 3: Commit `feat(ui): tokens e utilitários da identidade Marginália`.

### Task 2: Lógica pura de leitura e spoiler (TDD)

**Files:**
- Create: `src/lib/reading.ts`, `src/lib/reading.test.ts`

**Produces:**
- `readingProgress(current: number, total: number | null | undefined): { percent: number; current: number; total: number | null }`. `percent` vai de 0 a 100, inteiro arredondado. `current` fica entre 0 e o total (só ≥ 0 se não houver total). Com `total` nulo ou ≤ 0, `percent` = 0 e `total` = null.
- `spoilerMarkerLabel(marker: { page?: number | null; chapter?: number | null }): string`. Com página: `"Página 180 em diante"`. Só com capítulo: `"Capítulo 8 em diante"`. Com os dois, a página vence. Sem nenhum: `"Contém spoiler"`.

- [ ] Step 1: Escrever os testes:
```ts
expect(readingProgress(145, 262)).toEqual({ percent: 55, current: 145, total: 262 });
expect(readingProgress(300, 262)).toEqual({ percent: 100, current: 262, total: 262 });
expect(readingProgress(-3, 262).current).toBe(0);
expect(readingProgress(10, 0)).toEqual({ percent: 0, current: 10, total: null });
expect(readingProgress(10, null).total).toBeNull();
expect(spoilerMarkerLabel({ page: 180 })).toBe("Página 180 em diante");
expect(spoilerMarkerLabel({ chapter: 8 })).toBe("Capítulo 8 em diante");
expect(spoilerMarkerLabel({ page: 180, chapter: 8 })).toBe("Página 180 em diante");
expect(spoilerMarkerLabel({})).toBe("Contém spoiler");
```
- [ ] Step 2: `npx vitest run src/lib/reading.test.ts` → FAIL (módulo inexistente).
- [ ] Step 3: Implementar.
- [ ] Step 4: Rodar de novo → PASS.
- [ ] Step 5: Commit `feat(lib): progresso de leitura e rótulo de spoiler`.

### Task 3: Kit — componentes base refeitos

**Files (Modify):** `src/components/ui/Button.tsx`, `Input.tsx`, `Badge.tsx`, `BrandMark.tsx`, `BookCover.tsx`, `Avatar.tsx`. **Create:** `src/components/ui/PageCard.tsx`. **Delete:** `src/components/ui/Card.tsx` (substituir os imports por `PageCard`).

**Produces:**
- `Button` variants: `"primary" | "ink" | "outline" | "ghost" | "danger"`; sizes `"sm" | "md" | "lg"`; `rounded-[3px]`; foco com `ring-ink`. Os usos de `variant="accent"` e `variant="secondary"` viram `primary` e `outline`.
- `Badge` variants: `"default" | "ink" | "margin" | "highlight"`. O prop `mono` é removido.
- `PageCard` props: `{ as?: "div" | "article" | "section"; padding?: "none" | "sm" | "md" | "lg"; dogEar?: boolean; stack?: boolean; className?: string; children }`. Para ter orelha interativa, o link pai precisa ter `className="group"`.
- `BrandMark`: mesma API, com as cores trocadas.

- [ ] Step 1: Implementar os arquivos; `npx tsc --noEmit` acusa os imports quebrados de `Card` e as variants antigas.
- [ ] Step 2: Corrigir os consumidores até o `tsc` passar.
- [ ] Step 3: Commit `feat(ui): kit base Marginália (Button, Input, Badge, PageCard)`.

### Task 4: Kit — elementos de livro

**Files (Create em `src/components/ui/`):** `MarginNote.tsx`, `Highlight.tsx`, `ChapterLabel.tsx`, `DropCap.tsx`, `Footnote.tsx`, `ReadingProgress.tsx`, `SpoilerVeil.tsx`, `MarginRule.tsx`.

**Consumes:** `readingProgress`, `spoilerMarkerLabel` (Task 2).

**Produces:**
- `MarginNote({ children, arrow?: "down-right" | "down-left" | "none", className? })`: `font-hand text-ink`, rotação de -4° e `aria-hidden`.
- `Highlight({ children, animated?: boolean = true })`: span `.highlight`, ou `.highlight-static` se `animated` for `false`.
- `ChapterLabel({ children, as?: "p" | "span" })`: serif itálico, `text-ink-faint`.
- `DropCap({ children, className? })`: `<p class="drop-cap">`.
- `Footnote({ n?: number = 1, children })`: `<sup>` com `n` + texto pequeno `text-ink-faint`.
- `ReadingProgress({ current: number; total: number | null; className? })`: `role="progressbar"`, `aria-valuemin=0`, `aria-valuemax=total`, `aria-valuenow=current` e o fitilho na posição de `percent`. Sem total, mostra só "p. X".
- `SpoilerVeil({ page?: number | null; chapter?: number | null; action?: React.ReactNode })`: borda tracejada `ink`, `.spoiler-hatch`, ícone `PenLine`, texto de `spoilerMarkerLabel` + "Esta conversa abre quando você chegar lá." Sem props de conteúdo.
- `MarginRule({ children, className? })`: wrapper `relative margin-rule` que já aplica o padding esquerdo (`pl-6 sm:pl-24`).

- [ ] Step 1: Implementar.
- [ ] Step 2: `npx tsc --noEmit` → sem erros.
- [ ] Step 3: Commit `feat(ui): elementos de livro do kit Marginália`.

### Task 5: Página `/dev/kit` + teste de tokens proibidos

**Files:**
- Create: `src/app/dev/kit/page.tsx` (chama `notFound()` se `process.env.NODE_ENV === "production"`)
- Create: `src/design-tokens.test.ts`

- [ ] Step 1: Escrever `design-tokens.test.ts`: percorre `src/**/*.tsx` e espera zero ocorrências da regex `/\b(bg|text|border|ring|from|to|via|fill|stroke|divide|outline)-(background|surface(-subtle)?|foreground|accent(-soft)?|sage(-soft)?|border-warm|ink-muted)\b|\bfont-mono\b|#[0-9a-fA-F]{6}\b/`, ignorando `BrandMark.tsx` só se ele usar `var(--...)`. A mensagem de falha lista `arquivo:linha`.
- [ ] Step 2: `npx vitest run src/design-tokens.test.ts` → FAIL listando as telas ainda não migradas (esperado até a Task 7).
- [ ] Step 3: Criar `/dev/kit` com: paleta (amostras + nome + hex), tipografia, `Button` em todas as variants e tamanhos, `Input`, `Badge`, `PageCard` (com e sem orelha/pilha), `ChapterLabel`, `DropCap`, `Footnote`, `ReadingProgress` (145/262, 0/null, 300/262), `SpoilerVeil` (página, capítulo, genérico), uma amostra "vitrine" com `MarginNote` + `Highlight` e uma amostra "app" sem os dois.
- [ ] Step 4: `curl -s -o /dev/null -w '%{http_code}' localhost:3000/dev/kit` → 200; screenshot conferido.
- [ ] Step 5: Commit `feat(ui): página de referência /dev/kit e teste de tokens`.

### Task 6: Migração — shell e vitrine

**Files (Modify):** `src/app/(public)/layout.tsx`, `src/app/(app)/layout.tsx`, `src/components/layout/Navbar.tsx`, `Footer.tsx`, `NavbarAuthButtons.tsx`, `src/app/(public)/page.tsx`, `src/app/(public)/u/[username]/page.tsx`, `src/components/profile/EditProfileDrawer.tsx`.

- [ ] Step 1: Navbar/Footer: papel, borda `rule`, links `ink-soft` com hover `ink`. O CTA "Entrar" fica em `text-ink font-semibold`.
- [ ] Step 2: Home: o conteúdo fica dentro de `MarginRule`. Hero com `ChapterLabel` ("Capítulo I — onde tudo começa"), título com `Highlight`, `DropCap` no texto de apresentação, 2 `MarginNote` ("sem spoilers", "leia junto"). Cards de clube viram `PageCard dogEar stack` dentro de `Link className="group"`, com `Footnote` para membros/livro. A seção do produto ganha exemplos de `ReadingProgress` e `SpoilerVeil`.
- [ ] Step 3: Perfil: estante e progresso com `ReadingProgress`, resenhas em `PageCard`, rótulos em `ChapterLabel`/`Footnote`. No máximo 2 `MarginNote`.
- [ ] Step 4: Conferir no navegador `/` e `/u/alice` em 1280px e 375px.
- [ ] Step 5: Commit `feat(ui): vitrine na identidade Marginália`.

### Task 7: Migração — fluxos (papel limpo)

**Files (Modify):** `src/app/(auth)/layout.tsx`, `entrar/page.tsx`, `cadastro/page.tsx`, `onboarding/page.tsx`, `onboarding/onboarding-form.tsx`, `src/app/(app)/configuracoes/page.tsx`, `settings-form.tsx`, `src/components/auth/AuthModal.tsx`, `GoogleSignInButton.tsx`, `AuthModalTrigger.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`.

- [ ] Step 1: Migrar para os tokens e componentes do kit, sem `MarginNote` e sem `Highlight`. 404: `ChapterLabel` "Página arrancada" e título "Esta página não está no livro". O botão do Google mantém as cores oficiais do logo dentro de um SVG com `fill` via `style`, ou num arquivo `public/` (para não violar a regra de `#hex` em `.tsx`).
- [ ] Step 2: `npx vitest run` → todos PASS, inclusive `design-tokens.test.ts`.
- [ ] Step 3: Commit `feat(ui): fluxos de auth, configurações e erros na Marginália`.

### Task 8: Verificação final

- [ ] Step 1: `npm run lint && npx tsc --noEmit && npm test && npm run build` → tudo verde.
- [ ] Step 2: Navegador: `/`, `/entrar`, `/cadastro`, `/u/alice`, `/configuracoes` (logado), `/dev/kit`, uma rota 404, em 1280px e 375px.
- [ ] Step 3: Commit final, se houver ajustes.
