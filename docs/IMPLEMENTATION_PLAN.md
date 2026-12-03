# Fika — Plano de Implementação (MVP e Preparação de Evolução)

**Versão:** 1.0  
**Estratégia:** Entrega incremental por marcos verticais (cada sprint entrega valor verificável de ponta a ponta), respeitando rigorosamente a ordem de dependência:  
`Setup → Banco/Auth → Catálogo de Livros → Clubes → Feed/Spoilers/Interações → Eventos/Explorar → SEO/Hardening`.

---

## 1. Visão Geral dos Marcos (Fase 1 — MVP)

```mermaid
flowchart LR
    S0["Sprint 0\nSetup & UI Base"] --> S1["Sprint 1\nDB, Auth & Perfil"]
    S1 --> S2["Sprint 2\nCatálogo & Progresso"]
    S2 --> S3["Sprint 3\nClubes & Privacidade"]
    S3 --> S4["Sprint 4\nFeed, Uploads & Spoilers"]
    S4 --> S5["Sprint 5\nComentários, Reações & Resenhas"]
    S3 --> S6["Sprint 6\nEventos (Fikas) & Explorar"]
    S5 --> S7["Sprint 7\nSEO, Cache & Auditoria"]
    S6 --> S7
```

---

## 2. Detalhamento dos Sprints do MVP

### Sprint 0 — Setup, Arquitetura Base e Design System
**Objetivo:** preparar a fundação do repositório, padrões de qualidade, variáveis de ambiente validadas e componentes base de UI.  
**Dependências:** Nenhuma.

#### Tarefas Técnicas Atômicas
- [ ] Inicializar projeto Next.js (App Router, TypeScript `strict: true`, Tailwind CSS, `src/`).
- [ ] Configurar ESLint, Prettier, path aliases (`@/*`) e validação tipada de variáveis de ambiente (`src/lib/env.ts` com Zod).
- [ ] Instalar e configurar `shadcn/ui` + tokens de design (paleta acolhedora inspirada em café/papel, tipografia via `next/font` com `display: 'swap'`).
- [ ] Criar estrutura base de pastas conforme `docs/ARCHITECTURE.md` (`src/modules/*`, `src/lib/*`, `src/components/*`).
- [ ] Implementar utilitários fundacionais: `src/lib/slug.ts`, `src/lib/cache-tags.ts`, helper padrão `ActionResult<T>` e `src/app/api/health/route.ts`.
- [ ] Configurar Vitest (testes unitários para políticas e `SpoilerGuard`) e Playwright (smoke tests de SEO e vazamento de spoilers).

#### Critérios de Aceite
- `npm run build`, `npm run lint` e `npm run test` passam sem erros.
- Layout raiz (`(public)/layout.tsx`) renderiza Navbar, Footer e páginas de erro (`not-found.tsx`, `error.tsx`) sem CLS.

---

### Sprint 1 — Banco de Dados, Autenticação e Perfil do Leitor
**Objetivo:** operacionalizar o PostgreSQL/Prisma, fluxo completo de autenticação e criação da página pública `/u/[username]`.  
**Dependências:** Sprint 0.

#### Tarefas Técnicas Atômicas
- [ ] Provisionar PostgreSQL dedicado (Docker local em dev / instância PostgreSQL dedicada em produção) e aplicar `prisma/schema.prisma` com a migration inicial + migration SQL customizada (`pg_trgm` e `CHECK constraints` de `docs/DATABASE_SCHEMA.md`).
- [ ] Criar `src/lib/db.ts` (singleton PrismaClient) e `prisma/seed.ts` (dados fictícios realistas para desenvolvimento: 2 clubes públicos, 1 restrito, 1 privado, 5 livros, posts com/sem spoiler).
- [ ] Configurar Auth.js v5 (`src/lib/auth.ts` + `src/app/api/auth/[...nextauth]/route.ts`) com `@auth/prisma-adapter`, provedor Google OAuth e login por Email/Senha (hash Argon2id) ou Magic Link.
- [ ] Criar helpers server-side `getCurrentUser()` e `requireAuth()` + proteção do route group `(app)/layout.tsx`.
- [ ] Construir páginas `/entrar`, `/cadastro` e `/onboarding` (definição obrigatória de `@username` único validado em servidor).
- [ ] Implementar página pública `/u/[username]` (RSC) e `/configuracoes` (edição de nome, bio, avatar e visibilidade da estante).

#### Critérios de Aceite
- Usuário consegue criar conta, concluir onboarding definindo `@username` único e manter sessão em Server Components e Server Actions.
- Visitante deslogado visualiza `/u/[username]`, mas é redirecionado para `/entrar` ao tentar acessar `/configuracoes` ou executar mutações.
- Tentativa de escolher `@username` reservado (`admin`, `api`, `explorar`, `novo-clube`) ou duplicado é bloqueada no servidor.

---

### Sprint 2 — Catálogo de Livros (Cache Local), `/livro/[slug]` e Progresso de Leitura
**Objetivo:** integrar busca externa com cache local no PostgreSQL e habilitar a estante pessoal com marcação exata de página/capítulo.  
**Dependências:** Sprint 1.

#### Tarefas Técnicas Atômicas
- [x] Implementar adapters `src/modules/books/providers/google-books.adapter.ts` (timeout 3s) e `open-library.adapter.ts` (fallback automático).
- [x] Implementar `src/modules/books/book.normalizer.ts` (extração de `isbn13`/`isbn10`, normalização de capa HTTPS, geração de slug canônico único).
- [x] Implementar `src/modules/books/book.service.ts` com busca híbrida (DB local primeiro + API externa) e `ensureBookInCatalog()` (upsert deduplicado por `isbn13 -> googleBooksId -> openLibraryKey`).
- [x] Criar `GET /api/books/search` com validação Zod, cache de curta duração e rate limit + componente cliente `BookSearchCombobox`.
- [x] Implementar Server Actions `upsertUserBookAction` e `updateReadingProgressAction` (status, `currentPage`, `currentChapter`).
- [x] Construir página `/livro/[slug]` (RSC): capa otimizada, ficha técnica, sinopse, controle de estante/progresso do leitor (via `<Suspense>`), seção de clubes lendo e espaço para resenhas.
- [x] Exibir estante pessoal e livro(s) atual(is) com barra de progresso em `/u/[username]`.

#### Critérios de Aceite
- Buscar um livro já salvo no banco não dispara requisição às APIs externas.
- Se a Google Books API falhar ou der timeout, o fallback para Open Library retorna resultados de forma transparente.
- Selecionar o mesmo livro duas vezes (mesmo ISBN-13) nunca cria registros duplicados na tabela `Book`.
- Usuário logado marca um livro como `Lendo` na página 85 e o progresso persiste imediatamente em `/livro/[slug]` e `/u/[username]`.

---

### Sprint 3 — Clubes do Livro, Privacidade, Membros e Estante Coletiva
**Objetivo:** permitir criação e gestão completa de clubes com os 3 níveis de privacidade rigorosamente aplicados no servidor.  
**Dependências:** Sprint 2.

#### Tarefas Técnicas Atômicas
- [x] Implementar `src/modules/clubs/club.policy.ts` centralizando 100% da matriz RBAC e privacidade (`canViewClub`, `canPost`, `canModerate`, `canManageSettings`).
- [x] Implementar Server Actions em `src/modules/clubs/club.actions.ts`: criar clube (`/novo-clube`), editar configurações/privacidade (gravando `ClubSlugRedirect` ao mudar slug), entrar em clube `PUBLIC`, solicitar entrada em `RESTRICTED`, aprovar/rejeitar/banir em `/c/[slug]/membros`, alterar cargos.
- [x] Implementar fluxo de convites (`createInviteLinkAction`, `revokeInviteAction`, `acceptInviteAction`) e rota `/c/[slug]/convite/[token]` para clubes `PRIVATE`.
- [x] Implementar estante do clube (`setClubBookAction`, `/c/[slug]/estante`): livro `CURRENT`, lista `WISHLIST` e histórico `COMPLETED`.
- [x] Construir layout `/c/[slug]/layout.tsx` (header, tabs, guarda `PRIVATE -> notFound()`, redirecionamento 301 via `ClubSlugRedirect`).
- [x] Conectar a seção "Clubes lendo este livro" em `/livro/[slug]` filtrando estritamente `privacy IN ('PUBLIC', 'RESTRICTED')`.

#### Critérios de Aceite
- Requisição deslogada ou de não-membro para `/c/[slug-privado]`, `/c/[slug-privado]/estante` ou `/c/[slug-privado]/membros` retorna HTTP `404` e header/meta `noindex, nofollow`.
- Clube `PRIVATE` jamais aparece em `/livro/[slug]`.
- Convite válido permite entrada em clube `PRIVATE` após login; convite expirado, esgotado ou revogado é rejeitado no servidor.
- Admin consegue promover/rebaixar moderador; apenas `OWNER` consegue excluir ou transferir o clube.

---

### Sprint 4 — Feed de Postagens, Upload de Imagens (R2) e Motor de Spoilers (Zero-Leak)
**Objetivo:** entregar o coração do Fika — discussões com imagens e trava de spoilers 100% segura no servidor.  
**Dependências:** Sprint 3.

#### Tarefas Técnicas Atômicas
- [ ] Configurar cliente Cloudflare R2 (`src/lib/storage.ts`) e endpoint autenticado `POST /api/uploads/presign` (validação de MIME, tamanho máx. 5MB e rate limit).
- [ ] Construir componente cliente `ImageUploader` (remoção de EXIF no cliente + upload direto via PUT + preview de até 4 imagens).
- [ ] Implementar `src/modules/posts/spoiler.guard.ts`:
  - `redactPostForViewer(post, viewer, userBookMap)` retornando `RedactedPostDTO` (`content: null`, `images: []`) sempre que `canViewSpoiler === false`.
  - Avaliação das regras `MANUAL`, `PAGE` (`currentPage >= spoilerPage || status === COMPLETED`) e `CHAPTER`.
- [ ] Implementar `src/modules/posts/post.queries.ts` com paginação por cursor (`isPinned DESC, createdAt DESC, id DESC`), *batch lookup* de `UserBook` e passagem obrigatória pelo `SpoilerGuard`.
- [ ] Implementar Server Actions: `createPostAction`, `deletePostAction`, `togglePinPostAction` e **`revealPostSpoilerAction(postId)`** (retornando conteúdo e URLs de imagem sob demanda).
- [ ] Construir `PostComposer` (Markdown seguro, vínculo com livro, seletor de tipo de spoiler + alerta para não pôr spoiler no título), feed em `/c/[slug]/page.tsx`, página `/c/[slug]/post/[id]/page.tsx` e componente cliente `SpoilerGate`.
- [ ] Escrever testes automatizados (unitários + Playwright E2E) inspecionando o HTML bruto (`curl`/response text e `__next_f`) para provar ausência total do texto de spoiler.

#### Critérios de Aceite
- **Teste de Segurança Zero-Leak (obrigatório):** ao requisitar `/c/[slug]` ou `/c/[slug]/post/[id]` como visitante deslogado ou como membro na página 50 de um livro, o texto de um post marcado como spoiler da página 145 **não aparece em nenhum lugar do HTML nem do payload RSC**.
- Ao atualizar o progresso para a página 145 (ou clicar em "Revelar mesmo assim"), o texto e as imagens do post são carregados corretamente via Server Action.
- Upload de imagem funciona direto para o R2 sem trafegar bytes pela função serverless do Next.js.

---

### Sprint 5 — Comentários Aninhados, Reações Temáticas e Resenhas em Camada Dupla
**Objetivo:** completar o ciclo de engajamento social dentro dos clubes e integrar resenhas entre perfil pessoal, página do livro e feed do clube.  
**Dependências:** Sprint 4.

#### Tarefas Técnicas Atômicas
- [ ] Implementar `createCommentAction`, `deleteCommentAction` e `revealCommentSpoilerAction` com suporte a aninhamento (`parentId`, `rootId`, `depth <= 3`) e aplicação do `SpoilerGuard` em comentários.
- [ ] Construir `CommentThread` (RSC para árvore inicial segura + Client Component para formulário inline de resposta e revelação de spoiler individual).
- [ ] Implementar `toggleReactionAction` (posts e comentários) com os tipos literários (`GOOD_THEORY`, `DEEP_ANALYSIS`, `MADE_ME_CRY`, `PLOT_TWIST`, `LOVED_IT`, `COFFEE_CHEERS`) e UI otimista (`ReactionBar`).
- [ ] Implementar `upsertReviewAction` (1 resenha canônica por `(userId, bookId)` com recálculo transacional de `Book.averageRating` e `Book.ratingsCount`) + opção de compartilhar simultaneamente como `Post(type=REVIEW, reviewId)` em um clube escolhido.
- [ ] Exibir resenhas públicas em `/livro/[slug]` e `/u/[username]`, e cards de resenha compartilhada no feed `/c/[slug]`.

#### Critérios de Aceite
- Comentários respondem até 3 níveis de aninhamento mantendo performance de 1 query por post.
- Comentário marcado como spoiler também passa por redação server-side (Zero-Leak).
- Publicar uma resenha em `/livro/[slug]` com "Compartilhar no clube X" exibe a resenha no perfil, na página do livro e no feed do clube sem duplicar dados; editar a resenha reflete em todos os locais.
- Reações alternam instantaneamente com atualização otimista e respeitam unicidade `(userId, target, type)`.

---

### Sprint 6 — Módulo de Eventos ("Fikas") e Página `/explorar`
**Objetivo:** entregar a agenda de encontros com RSVP seguro e a vitrine principal de descoberta orgânica.  
**Dependências:** Sprint 3 (pode rodar em paralelo parcial com Sprint 5).

#### Tarefas Técnicas Atômicas
- [ ] Implementar `src/modules/events/event.queries.ts` (separando eventos futuros e passados e ocultando `meetingUrl` / endereço restrito de não-membros).
- [ ] Implementar Server Actions: `createEventAction`, `updateEventAction`, `cancelEventAction` (restritas a `MODERATOR`/`ADMIN`/`OWNER`) e `upsertEventRsvpAction` (restrita a membros `ACTIVE`, atualizando `goingCount` em transação).
- [ ] Construir páginas `/c/[slug]/eventos` e `/c/[slug]/eventos/[eventId]` com lista de atividades, badge `Online`/`Presencial`/`Híbrido`, botão `RsvpControls` e lista de confirmados.
- [ ] Construir `/explorar` (RSC) com busca textual (`pg_trgm`) de clubes públicos/restritos, filtros por categoria/livro e vitrine de livros mais lidos na plataforma.
- [ ] Construir Home (`/`) com proposta de valor do Fika, vitrine de clubes públicos ativos e CTAs claros de exploração/criação de clube.

#### Critérios de Aceite
- Visitante vê data, título, atividades e modalidade do evento público, mas **não** vê o link da videochamada (`meetingUrl`), que só aparece para membros `ACTIVE`.
- Membro alterna RSVP (*Vou* / *Talvez* / *Não vou*) e o contador `goingCount` atualiza com precisão.
- `/explorar` nunca lista clubes `PRIVATE`.

---

### Sprint 7 — SEO Técnico Completo, Cache/Revalidação, Auditoria e Lançamento
**Objetivo:** blindar SEO, performance, cache distribuído e segurança antes de abrir o MVP para os primeiros clubes reais.  
**Dependências:** Sprints 5 e 6.

#### Tarefas Técnicas Atômicas
- [ ] Implementar `generateMetadata` completo (título, descrição segura para spoilers, canonical, `openGraph`, `twitter`, `robots`) em todas as rotas públicas e forçar `robots: { index: false, follow: false }` em clubes `PRIVATE` e rotas `(app)`/`(auth)`.
- [ ] Implementar geração dinâmica de Open Graph (`opengraph-image.tsx` com `next/og`) em `/c/[slug]`, `/c/[slug]/post/[id]`, `/livro/[slug]` e `/u/[username]` (garantindo bloqueio total em clubes `PRIVATE` e selo seguro em posts com spoiler).
- [ ] Implementar `src/components/seo/JsonLd.tsx` com schemas `Book` + `AggregateRating`, `Review`, `DiscussionForumPosting` (sem `articleBody` se spoiler), `Event`, `ProfilePage` e `BreadcrumbList`.
- [ ] Implementar `src/app/sitemap.ts` (excluindo estritamente clubes `PRIVATE`) e `src/app/robots.ts`.
- [ ] Revisar todas as tags de cache (`src/lib/cache-tags.ts`) e validar invalidações (`revalidateTag` / `revalidatePath`) em todas as Server Actions, especialmente na troca de privacidade de clube para `PRIVATE`.
- [ ] Executar bateria de auditoria: Lighthouse (LCP < 2.5s, CLS < 0.05, SEO >= 95), Google Rich Results Test, verificação de headers HTTP (`X-Robots-Tag`) e testes E2E de segurança.
- [ ] Configurar deploy de produção (Vercel/VPS + PostgreSQL dedicado + Cloudflare R2 + Sentry + backups automáticos).

#### Critérios de Aceite
- Todas as rotas públicas atingem **SEO >= 95** e **Performance >= 90** no Lighthouse mobile.
- Compartilhar links de clube público, livro e post no WhatsApp/X/Discord renderiza card Open Graph dinâmico sem vazar spoilers.
- `sitemap.xml` não contém nenhum slug de clube `PRIVATE`; acessar um clube `PRIVATE` como Googlebot retorna `404` com `noindex, nofollow`.

---

## 3. Preparação Técnica para as Fases 2 e 3 (Evitando Dívida Técnica Hoje)

Para que a evolução rumo às Fases 2 (Retenção) e 3 (Escala/Viralização) aconteça sem refatorações traumáticas, a equipe deve seguir as diretrizes abaixo desde o Sprint 0:

| Área | O que FAZER no MVP | O que EVITAR hoje (Armadilhas de Dívida Técnica) |
| :--- | :--- | :--- |
| **Autorização (RBAC)** | Centralizar todas as verificações em `club.policy.ts` e `spoiler.guard.ts`. | Espalhar `if (member.role === 'ADMIN')` soltos em páginas e ações (quebra ao introduzir novos recursos como enquetes e pautas na Fase 2). |
| **Paginação do Feed** | Usar **cursor-based pagination** (`createdAt`, `id`) desde o dia 1. | Usar `OFFSET / page=N` no feed (degrada rapidamente e gera itens duplicados/pulados quando novos posts chegam). |
| **Livros & Edições** | Manter `UserBook.totalPagesOverride` e `currentChapter` já no schema e abstrair buscas via `book.service.ts`. | Chamar a Google Books API diretamente dentro de componentes ou assumir que todo usuário lê a mesma edição com o mesmo número de páginas (travaria o refinamento de spoilers da Fase 2). |
| **Resenhas** | Manter `Review` canônica separada de `Post` (`Post.reviewId`). | Salvar nota e resenha como texto solto dentro da tabela `Post` (impediria estatísticas do livro, histórico do clube e compartilhamento duplo). |
| **Mídia & Storage** | Salvar sempre `storageKey` (chave interna no R2) além da URL, passando por helper `resolveMediaUrl()`. | Gravar URLs absolutas hardcoded de um único bucket público sem `storageKey` (impediria assinar URLs de spoilers/clubes privados ou migrar CDN no futuro). |
| **URLs & SEO** | Implementar `ClubSlugRedirect` (301) e slugs determinísticos desde o MVP. | Usar IDs crus em URLs públicas (`/c/clx92k1...`) ou deixar links antigos retornarem 404 ao renomear um clube. |
| **Notificações & Jobs (Fase 2)** | Estruturar side-effects (ex.: aprovação de membro, novo evento) em funções de domínio claras, prontas para publicar eventos em fila/cron (ex.: QStash/Trigger.dev/Inngest). | Acoplar envio síncrono de múltiplos e-mails diretamente dentro do tempo de resposta das Server Actions. |
| **Monetização (Fase 3)** | Manter `Book.isbn13` limpo e `Club`/`User` com `isVerified` já previstos no schema, sem nenhuma lógica de pagamento no código do MVP. | Construir tabelas de checkout/assinatura prematuramente antes de validar retenção orgânica dos clubes. |
