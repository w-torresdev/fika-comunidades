# Fika — Arquitetura Técnica (Next.js App Router)

**Versão:** 1.0  
**Stack Base:** Next.js (App Router) · TypeScript · PostgreSQL · Prisma ORM · Auth.js v5 · Tailwind CSS + shadcn/ui · Cloudflare R2  

---

## 1. Visão Geral da Arquitetura e Stack Recomendada

O Fika adota uma arquitetura **Monólito Modular orientado a Domínios** sobre **Next.js App Router**, otimizada para **leitura pública de altíssima performance (SEO/SSR/Cache)** combinada com **interações autenticadas seguras via Server Actions**.

| Camada | Tecnologia Recomendada | Justificativa Arquitetural |
| :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js 15+ (App Router, React 19) | RSC nativos (zero vazamento de spoilers no bundle/HTML), `generateMetadata`, `opengraph-image`, Server Actions e cache por tags (`revalidateTag`). |
| **Linguagem & Validação** | TypeScript (strict) + Zod | Tipagem fim-a-fim do banco até o formulário; contratos validados na borda de todas as Server Actions e Route Handlers. |
| **Banco de Dados** | PostgreSQL 16+ (Dedicado / Self-hosted via Docker, VPS ou RDS/Cloud SQL) | Banco relacional completo sem lock-in, com integridade referencial forte, índices parciais, `pg_trgm` (busca fuzzy) e enums nativos. |
| **ORM** | Prisma ORM | Schema declarativo único, migrações versionadas, tipagem gerada e excelente integração com Auth.js Adapter. |
| **Autenticação** | Auth.js v5 (NextAuth) com Prisma Adapter | Controle total dos dados de usuário no PostgreSQL, sem custo por MAU, suporte nativo a Server Components, Server Actions e middleware. **Decisão aprovada.** |
| **Armazenamento de Mídia** | Cloudflare R2 (S3-compatible) + Presigned URLs | Custo zero de egress, controle fino de chaves e suporte a URLs assinadas para mídia de posts com spoiler. **Decisão aprovada.** |
| **UI & Design System** | Tailwind CSS + shadcn/ui + Lucide | Componentes acessíveis (Radix UI), leve no bundle de JS e alta customização visual para a identidade acolhedora do Fika. |
| **Rate Limiting & Cache Auxiliar** | Upstash Redis (opcional no dia 1; recomendado antes de produção aberta) | Proteção contra abuso em buscas na API de livros, `revealPostSpoilerAction`, criação de posts e login. |
| **Observabilidade** | Sentry + Logs estruturados (Pino) | Rastreamento de erros em Server Actions, latência de queries Prisma e falhas na integração com APIs de livros. |

---

## 2. Estrutura Completa de Pastas e Rotas (Next.js App Router)

A organização separa **roteamento (`src/app`)**, **lógica de domínio/serviços (`src/modules`)** e **infraestrutura compartilhada (`src/lib`, `src/server`)**, mantendo os arquivos `page.tsx` finos e fáceis de testar.

```text
fika/
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   └── IMPLEMENTATION_PLAN.md
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx                          # Root layout (Fontes, Theme, Toaster, SessionProvider mínimo)
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   ├── robots.ts                           # Regras de crawl (bloqueia /api, /novo-clube, /convite)
│   │   ├── sitemap.ts                          # Sitemap dinâmico (exclui estritamente clubes PRIVATE)
│   │   │
│   │   ├── (public)/                           # Layout principal com Navbar + Sidebar de descoberta
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                        # Home / Landing + vitrine de clubes em destaque
│   │   │   ├── explorar/
│   │   │   │   └── page.tsx                    # Descoberta de clubes (PUBLIC/RESTRICTED) e livros
│   │   │   │
│   │   │   ├── c/[slug]/                       # === CONTEXTO DO CLUBE ===
│   │   │   │   ├── layout.tsx                  # Header do clube, tabs (Feed, Estante, Eventos, Membros), guarda PRIVATE
│   │   │   │   ├── opengraph-image.tsx         # Card OG dinâmico do clube (bloqueado para PRIVATE)
│   │   │   │   ├── page.tsx                    # Feed principal do clube (posts fixados + timeline)
│   │   │   │   ├── estante/
│   │   │   │   │   └── page.tsx                # Livro atual, lidos e lista de desejos do clube
│   │   │   │   ├── eventos/
│   │   │   │   │   ├── page.tsx                # Agenda de "Fikas" (futuros e passados) + botão RSVP
│   │   │   │   │   └── [eventId]/
│   │   │   │   │       └── page.tsx            # Detalhe do evento (atividades, RSVP, [Fase 2: pauta])
│   │   │   │   ├── post/[id]/
│   │   │   │   │   ├── page.tsx                # Discussão individual + comentários aninhados (JSON-LD)
│   │   │   │   │   └── opengraph-image.tsx     # Card OG do post (com selo spoiler seguro)
│   │   │   │   ├── membros/
│   │   │   │   │   └── page.tsx                # Lista de membros + fila de aprovação (Mods/Admins)
│   │   │   │   ├── configuracoes/
│   │   │   │   │   └── page.tsx                # Gestão de privacidade, convites, perfil do clube (Admin)
│   │   │   │   └── convite/[token]/
│   │   │   │       └── page.tsx                # Aceite de convite (único ponto de entrada para clubes PRIVATE)
│   │   │   │
│   │   │   ├── livro/[slug]/                   # === PÁGINA AGREGADORA DE LIVRO ===
│   │   │   │   ├── page.tsx                    # Sinopse, ficha, clubes lendo, resenhas públicas + ação estante
│   │   │   │   └── opengraph-image.tsx         # Card OG com capa do livro e nota média
│   │   │   │
│   │   │   └── u/[username]/                   # === PERFIL PÚBLICO DO LEITOR ===
│   │   │       ├── page.tsx                    # Bio, livro atual + progresso, estante e resenhas
│   │   │       └── opengraph-image.tsx         # Card OG do perfil
│   │   │
│   │   ├── (auth)/                             # Fluxos de entrada sem poluição de navegação
│   │   │   ├── entrar/page.tsx
│   │   │   ├── cadastro/page.tsx
│   │   │   └── onboarding/page.tsx             # Definição obrigatória de @username no primeiro acesso
│   │   │
│   │   ├── (app)/                              # Rotas estritamente autenticadas (noindex)
│   │   │   ├── layout.tsx                      # Guard de sessão server-side
│   │   │   ├── novo-clube/page.tsx             # Wizard de criação de clube
│   │   │   ├── meus-clubes/page.tsx            # Feed personalizado dos clubes do usuário
│   │   │   └── configuracoes/page.tsx          # Conta, perfil, privacidade e preferências
│   │   │
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts     # Handlers do Auth.js
│   │       ├── books/search/route.ts           # Autocomplete cacheado/rate-limited (Google Books + DB)
│   │       ├── uploads/presign/route.ts        # Emissão de Presigned URL (R2) autenticada
│   │       └── health/route.ts                 # Healthcheck (DB + status)
│   │
│   ├── modules/                                # Domínios de negócio (vertical slices)
│   │   ├── books/
│   │   │   ├── book.service.ts                 # Orquestrador cache local + providers externos
│   │   │   ├── providers/
│   │   │   │   ├── google-books.adapter.ts
│   │   │   │   └── open-library.adapter.ts
│   │   │   ├── book.normalizer.ts              # Normalização ISBN, capas, slug canônico
│   │   │   └── book.actions.ts                 # Ações de estante/progresso do usuário
│   │   ├── clubs/
│   │   │   ├── club.policy.ts                  # RBAC e regras de privacidade (PUBLIC/RESTRICTED/PRIVATE)
│   │   │   ├── club.queries.ts                 # Queries cacheadas por tag + resolvers de acesso
│   │   │   └── club.actions.ts                 # Criar/editar clube, entrar, aprovar, convites, estante
│   │   ├── posts/
│   │   │   ├── spoiler.guard.ts                # Motor server-side de redação de spoilers (Zero-Leak)
│   │   │   ├── post.queries.ts                 # Feed paginado por cursor + aplicação do SpoilerGuard
│   │   │   ├── post.actions.ts                 # Criar/moderar post, revelar spoiler, comentar, reagir
│   │   │   └── review.actions.ts               # Criar/editar resenha pessoal + compartilhamento em clube
│   │   ├── events/
│   │   │   ├── event.queries.ts                # Listagem + proteção de meetingUrl para não-membros
│   │   │   └── event.actions.ts                # Criar/editar evento e RSVP
│   │   └── users/
│   │       ├── user.queries.ts                 # Perfil, estante, progresso em lote (batch lookup)
│   │       └── user.actions.ts                 # Onboarding, perfil, progresso de leitura
│   │
│   ├── components/
│   │   ├── ui/                                 # Primitivos shadcn/ui
│   │   ├── layout/                             # Navbar, Footer, Breadcrumbs
│   │   ├── seo/                                # JsonLd.tsx (helper tipado de Schema.org)
│   │   ├── spoilers/                           # SpoilerGate.tsx (Client), QuickProgressModal.tsx
│   │   ├── posts/                              # PostCard.tsx (RSC), PostComposer.tsx (Client), ReactionBar.tsx
│   │   ├── books/                              # BookCover.tsx, BookSearchCombobox.tsx (Client)
│   │   └── events/                             # EventCard.tsx, RsvpControls.tsx (Client)
│   │
│   └── lib/
│       ├── db.ts                               # Singleton PrismaClient
│       ├── auth.ts                             # Configuração Auth.js v5 + helper getCurrentUser()
│       ├── storage.ts                          # Cliente S3/R2 + gerador de presigned URLs
│       ├── cache-tags.ts                       # Constantes centralizadas de tags de revalidação
│       ├── slug.ts                             # Slugify determinístico + tratamento de colisões
│       ├── markdown.ts                         # Renderização segura (remark/rehype-sanitize)
│       └── rate-limit.ts                       # Wrapper de rate limiting
└── next.config.ts
```

---

## 3. Divisão de Responsabilidades: RSC vs. Client vs. Server Actions vs. Route Handlers

### 3.1 Server Components (RSC) — Padrão para toda a aplicação
Responsáveis por **100% da busca inicial de dados, validação de acesso, redação de spoilers e renderização HTML para SEO**:
- Todas as `page.tsx` e `layout.tsx` públicas (`/explorar`, `/c/[slug]`, `/c/[slug]/post/[id]`, `/c/[slug]/eventos`, `/livro/[slug]`, `/u/[username]`).
- **Guarda de Privacidade em `c/[slug]/layout.tsx` e `page.tsx`:** verifica `ClubPolicy.canViewClub(club, sessionUser)`. Se `PRIVATE` e sem vínculo `ACTIVE`, chama `notFound()` imediatamente (antes de consultar posts ou membros).
- **Guarda de Spoilers em `post.queries.ts`:** faz um único *batch lookup* de `UserBook` para todos os `bookId` presentes na página do feed e passa cada post pelo `SpoilerGuard.redactForViewer(post, viewer, userBookMap)`. Apenas o DTO seguro é passado como prop para componentes filhos.
- **Proteção de Dados Sensíveis de Eventos:** `event.queries.ts` remove `meetingUrl` e endereço restrito quando o visitante não é membro `ACTIVE`.

### 3.2 Client Components (`'use client'`) — Apenas folhas interativas
Mantidos pequenos, isolados nas extremidades da árvore de componentes e **jamais** recebendo conteúdo de spoiler não autorizado via props:
- `SpoilerGate`: renderiza o card bloqueado, botão *"Revelar mesmo assim"* (chama Server Action) e atalho *"Já cheguei na página X"* (atualiza progresso e desbloqueia).
- `PostComposer` & `ReviewComposer`: editor Markdown com preview, seletor de livro (`BookSearchCombobox`), configuração de trava de spoiler (manual / página / capítulo) e upload direto de imagens.
- `ImageUploader`: solicita presigned URL, envia direto ao R2 com barra de progresso e retorna `storageKey` + metadados ao formulário.
- `ReactionBar`: estado otimista (`useOptimistic`) para alternar reações temáticas literárias.
- `CommentThread` / `CommentForm`: resposta aninhada inline e revelação individual de spoilers em comentários.
- `ReadingProgressControl`: atualização rápida de página/capítulo atual e status na estante (`Quero Ler` / `Lendo` / `Lido`).
- `RsvpControls`: alternância de presença (*Vou* / *Talvez* / *Não vou*) nos eventos.
- `BookSearchCombobox`: input com debounce (300ms) consultando `/api/books/search`.

### 3.3 Server Actions (`'use server'`) — Todas as mutações + revelação de spoilers
Toda ação segue o mesmo pipeline padronizado:
1. **Autenticação** (`requireAuth()`).
2. **Validação de Input** (Zod schema).
3. **Rate Limit** (por `userId` / IP).
4. **Autorização** (`ClubPolicy` / `PostPolicy` no banco).
5. **Transação Prisma** (gravação + atualização de contadores denormalizados quando aplicável).
6. **Revalidação de Cache** (`revalidateTag` / `revalidatePath`).
7. **Retorno tipado** (`ActionResult<T>` sem vazar stack traces).

**Principais Server Actions do MVP:**
- **Spool/Spoilers:** `revealPostSpoilerAction(postId)`, `revealCommentSpoilerAction(commentId)` — retornam `{ content, images }` sob demanda após checar permissão de leitura do clube.
- **Clubes:** `createClubAction`, `updateClubAction`, `joinClubAction`, `requestJoinClubAction`, `reviewMembershipRequestAction`, `updateMemberRoleAction`, `createInviteLinkAction`, `acceptInviteAction`, `setClubBookAction`.
- **Posts & Resenhas:** `createPostAction`, `deletePostAction`, `togglePinPostAction`, `createCommentAction`, `toggleReactionAction`, `upsertReviewAction` (com flag opcional `shareToClubId`).
- **Leitura:** `upsertUserBookAction`, `updateReadingProgressAction`.
- **Eventos:** `createEventAction`, `updateEventAction`, `cancelEventAction`, `upsertEventRsvpAction`.

### 3.4 Route Handlers (`route.ts`) — Apenas integrações HTTP específicas
Usados estritamente onde Server Actions não são ideais:
- `GET/POST /api/auth/[...nextauth]`: fluxo OAuth e callbacks do Auth.js.
- `GET /api/books/search?q=...`: requisições `GET` idempotentes, canceláveis (`AbortController` no debounce do combobox) e cacheáveis por query.
- `POST /api/uploads/presign`: geração de URL pré-assinada do Cloudflare R2 após validar autenticação, MIME type (`image/jpeg`, `image/png`, `image/webp`) e tamanho máximo (ex.: 5MB).
- `GET /api/health`: endpoint de monitoramento de infraestrutura.

---

## 4. Estratégia de Cache, ISR e Revalidação (SEO + Personalização Segura)

### O Desafio Crítico no Next.js App Router
Ler a sessão do usuário (`cookies()` / `auth()`) no topo de uma rota torna a rota **dinâmica por padrão**, desativando o Full Route Cache (ISR) tradicional. Por outro lado, servir HTML estático com spoilers revelados ou dados de clubes privados em cache compartilhado seria uma **falha grave de segurança**.

### Solução Adotada: Arquitetura de Cache em Duas Camadas (Tagged Data Cache + Safe Dynamic Shell)

```mermaid
flowchart TD
    Req["Requisição HTTP (/c/duna-club)"] --> CheckSession["Leitura leve de sessão (cookie)"]
    CheckSession --> PublicData["Data Cache compartilhado (unstable_cache / tags)\nDados públicos do Clube + Feed SEMPRE REDATADO"]
    PublicData --> PrivacyCheck{"Clube é PRIVATE?"}
    PrivacyCheck -->|Sim| DynamicPrivate["Query direta sem cache compartilhado\nValida ClubMember ACTIVE -> senão 404"]
    PrivacyCheck -->|Não| ViewerCheck{"Usuário está logado?"}
    ViewerCheck -->|Visitante / Crawler| FastSSR["Renderiza direto do Data Cache\n(Spoilers redatados + Sem DB hit)"]
    ViewerCheck -->|Autenticado| HydrateUser["1 Batch Query: Membership + UserBookProgress\nDesbloqueia apenas spoilers elegíveis no RSC"]
```

**Por que essa arquitetura funciona melhor para o Fika:**
1. **Zero Vazamento de Spoilers em Cache Compartilhado:** o Data Cache compartilhado (por tags) armazena metadados públicos do clube, livros, estante e lista de posts **com o texto de spoiler isolado ou redatado** (ou consulta o conteúdo real apenas na camada autenticada). Visitantes deslogados e Googlebot recebem resposta quase instantânea (cache hit em memória/CDN) sem nunca ver conteúdo de spoiler.
2. **Clubes `PRIVATE` nunca entram em cache compartilhado público:** são resolvidos dinamicamente após verificação de `ClubMember.status === 'ACTIVE'` e enviam header `Cache-Control: private, no-store` e `X-Robots-Tag: noindex, nofollow`.
3. **ISR puro para rotas 100% públicas sem personalização crítica no shell:** a rota `/livro/[slug]` (ficha do livro, sinopse, clubes públicos lendo, resenhas públicas) e `/explorar` podem utilizar Data Cache com `revalidate: 300` (5 min) + revalidação sob demanda, enquanto controles do usuário (ex.: *"Na sua estante: Lendo pág. 120"*) são carregados dentro de um boundary `<Suspense>` dinâmico.

### Mapa de Tags de Cache (`src/lib/cache-tags.ts`) e Gatilhos de Revalidação

| Tag / Path | O que armazena | Eventos que disparam `revalidateTag` / `revalidatePath` |
| :--- | :--- | :--- |
| `explore:clubs` | Vitrine de clubes em `/explorar` | Criação de clube público/restrito, mudança de privacidade, alteração de nome/capa |
| `explore:books` | Livros em destaque em `/explorar` | Novo livro definido como `CURRENT` em clube público, novas resenhas |
| `club:${slug}` | Metadados, capa, privacidade e contadores do clube | Edição de configurações do clube, entrada/saída de membro, mudança de privacidade |
| `club-shelf:${clubId}` | Estante do clube (`CURRENT`, `COMPLETED`, `WISHLIST`) | Alteração do livro atual ou itens da estante do clube |
| `club-posts:${clubId}` | Lista/feed de posts públicos do clube | Novo post, exclusão de post, fixar/desafixar post, alteração de spoiler |
| `post:${postId}` | Detalhe do post, contagem de reações e comentários | Edição/exclusão do post, novo comentário, remoção de comentário, reação |
| `club-events:${clubId}` | Lista de eventos do clube | Criação, edição ou cancelamento de evento; alteração de contagem de RSVP |
| `book:${bookSlug}` | Página `/livro/[slug]`: metadados, clubes lendo, resenhas públicas | Sincronização do livro, nova resenha pública, clube público/restrito começa ou termina o livro |
| `user:${username}` | Perfil `/u/[username]`, estante pública e resenhas | Edição de perfil, atualização de estante/progresso, nova resenha |
| `sitemap` | Dados do `sitemap.xml` | Novo clube público/restrito, mudança de privacidade para `PRIVATE`, novo post/livro |

> **Regra para `revalidatePath` vs. `revalidateTag`:** preferir `revalidateTag` para invalidação cirúrgica de dados compartilhados entre múltiplas rotas (ex.: uma resenha compartilhada invalida simultaneamente `book:${bookSlug}`, `user:${username}` e `club-posts:${clubId}`), combinando com `revalidatePath` apenas quando necessário atualizar o Router Cache da rota atual após uma mutação.

---

## 5. Integração e Cache Local da API de Livros (Google Books + Open Library)

Para evitar latência, custos/quotas de API externa e URLs quebradas, o banco PostgreSQL do Fika atua como **Catálogo Canônico com Ingestão Sob Demanda (Lazy Write-Through Cache)**.

```mermaid
sequenceDiagram
    actor User as Leitor (Combobox)
    participant API as GET /api/books/search
    participant DB as PostgreSQL (Tabela Book)
    participant GB as Google Books API
    participant OL as Open Library API (Fallback)

    User->>API: Busca "Duna Frank Herbert" (debounced)
    API->>DB: Busca local (ILIKE / pg_trgm / ISBN)
    alt Resultados locais suficientes (>= 5 matches fortes)
        DB-->>API: Retorna livros locais (instantâneo)
        API-->>User: Lista de sugestões (source: local)
    else Poucos resultados locais ou busca por ISBN inédito
        API->>GB: Query externa (com API Key server-side + timeout 3s)
        alt Google Books OK
            GB-->>API: Resultados normalizados em memória
        else Erro / Quota / Timeout
            API->>OL: Fallback Open Library Search
            OL-->>API: Resultados normalizados em memória
        end
        API-->>User: Merge deduplicado (Locais + Externos não persistidos ainda)
    end
    User->>API: Seleciona um livro para Estante / Clube / Post
    Note over API,DB: Server Action ensureBookInCatalog(externalPayload)
    API->>DB: Upsert por isbn13 -> googleBooksId -> openLibraryKey
    DB-->>User: Retorna Book.id e Book.slug canônico
```

### Regras de Engenharia da Ingestão de Livros
1. **Persistência Apenas na Seleção (Evitar Poluição do Banco):** resultados de busca/autocomplete **não** são gravados no PostgreSQL até que um usuário selecione efetivamente o livro (para adicionar à estante, vincular a um clube, criar post ou abrir `/livro/[slug]`).
2. **Chave de Deduplicação Hierárquica:** ao persistir um livro via `ensureBookInCatalog`, a verificação segue a ordem:
   1. `isbn13` (prioritário — unifica Google Books e Open Library para a mesma edição).
   2. `googleBooksId`.
   3. `openLibraryKey`.
3. **Normalização de Metadados:**
   - **Capas:** forçar `https://`, substituir `zoom=1` por maior resolução quando disponível no Google Books ou buscar capa via Open Library Covers API pelo ISBN (`https://covers.openlibrary.org/b/isbn/{isbn13}-L.jpg`); armazenar URL verificada (e opcionalmente espelhar no R2 em job futuro para evitar links mortos).
   - **Slug Canônico:** `${slugify(title)}-${slugify(primaryAuthor)}` (ex.: `duna-frank-herbert`). Em caso de colisão, adicionar sufixo curto determinístico (`-2` ou últimos 4 dígitos do ISBN).
   - **Total de Páginas:** quando a API retornar `null` ou `0`, permitir exibição sem quebra e, na Fase 2, aceitar estimativa ou `totalPagesOverride` por usuário (para edições diferentes).
4. **Refresh de Cache (Staleness):** livros já persistidos registram `lastSyncedAt`. Metadados incompletos (ex.: sem sinopse ou sem capa) podem ser reconsultados em background se `lastSyncedAt` for mais antigo que 30 dias.
5. **Proteção de Quota:** cache de curto prazo (ex.: 10 minutos) por query normalizada (`q.trim().toLowerCase()`) + rate limit por IP/usuário em `/api/books/search`.

---

## 6. Estratégia de Upload e Armazenamento de Imagens

### Fluxo Direct-to-Storage (Cloudflare R2 + Presigned URLs)
Para não sobrecarregar o servidor Next.js (especialmente em ambientes serverless com limite de payload de 4.5MB), os arquivos **nunca trafegam pelo backend da aplicação**:

1. O cliente valida localmente extensão e tamanho (máx. `5 MB` para fotos de post/capa de clube, `2 MB` para avatar; tipos permitidos: `image/jpeg`, `image/png`, `image/webp`).
2. O cliente chama `POST /api/uploads/presign` enviando `{ context: 'post' | 'club_cover' | 'avatar', contentType, sizeBytes }`.
3. O servidor valida sessão, rate limit e regras do contexto, gera uma chave opaca com entropia criptográfica (`uploads/${context}/${year}/${month}/${uuidv7}.${ext}`) e retorna `{ uploadUrl, storageKey, publicUrl }`.
4. O browser faz `PUT` direto para o Cloudflare R2 usando a `uploadUrl` (expiração de 60 segundos, com `Content-Length` e `Content-Type` travados na assinatura).
5. Ao submeter o post/perfil via Server Action, o cliente envia os `storageKey`s; o servidor valida que pertencem ao usuário/contexto e persiste em `PostImage` / `Club` / `User`.

### Regras de Otimização e Segurança de Imagens
- **Otimização de Entrega:** domínio customizado do R2 (ex.: `media.fika.app`) configurado em `next.config.ts` (`images.remotePatterns`) para servir via `next/image` com WebP/AVIF automático e redimensionamento responsivo.
- **Proteção para Imagens em Posts com Spoiler:**
  - Quando `post.isSpoiler === true`, as chaves/URLs de `PostImage` **não são serializadas** na resposta inicial do servidor.
  - Em clubes `PRIVATE` ou posts com spoiler de alta rigidez, o bucket privado do R2 gera **Presigned GET URLs** (TTL de 15 minutos) apenas no momento da autorização ou chamada de `revealPostSpoilerAction`.
- **Higiene de Storage (Uploads Órfãos):** uploads iniciados cujo formulário foi abandonado são limpos por uma rotina periódica (cron semanal) que remove objetos sob `uploads/pending/` ou sem referência no banco após 24h.
- **Privacidade (EXIF):** remover metadados EXIF (localização GPS de fotos tiradas em cafés/residências) no cliente via Canvas/browser-image-compression antes do upload (e/ou via Cloudflare Image Transformations).
