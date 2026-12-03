# Fika — Modelagem de Dados (PostgreSQL + Prisma ORM)

**Versão:** 1.0  
**SGBD:** PostgreSQL 16+ (Neon / Supabase)  
**ORM:** Prisma ORM (pronto para `prisma migrate`)  

---

## 1. Decisões Estruturais de Modelagem

1. **Identificadores (`cuid` / `uuid`):** chaves primárias `String @id @default(cuid())` para URLs seguras e não-sequenciais (evita enumeração de volume de usuários/posts), combinadas com slugs legíveis e únicos (`Club.slug`, `Book.slug`, `User.username`) para SEO.
2. **Resenha em Camada Dupla sem Duplicação (`Review` + `Post.reviewId`):**
   - Cada leitor possui uma `Review` canônica por livro (`@@unique([userId, bookId])`), exibida no seu perfil (`/u/[username]`) e na página global `/livro/[slug]` (quando `isPublic = true`).
   - Ao compartilhar a resenha em um clube, cria-se um `Post` com `type = REVIEW` apontando para `reviewId`. Assim, a mesma resenha pode gerar debates independentes em clubes diferentes sem duplicar nota ou texto.
3. **Trava de Spoilers Estruturada:** tanto `Post` quanto `Comment` possuem campos explícitos (`isSpoiler`, `spoilerType`, `spoilerPage`, `spoilerChapter`, `spoilerLabel`), permitindo desbloqueio automático via comparação direta em memória com o mapa de `UserBook` (`currentPage` / `currentChapter` / `status === COMPLETED`).
4. **Comentários Aninhados Performáticos:** `Comment` usa *Adjacency List* (`parentId`) combinada com `rootId` e `depth` (limitado a 3 níveis visuais), permitindo carregar toda uma árvore de discussão em uma única query sem CTE recursiva cara no MVP.
5. **Preservação de Autoridade de SEO (`ClubSlugRedirect`):** caso um admin altere o slug do clube, o slug antigo é gravado para emitir `301 Permanent Redirect`.
6. **Pronto para a Fase 2 sem Bloquear o MVP:** campos opcionais de cronograma (`weeklyPageGoal`, `targetFinishAt`, `chapterRangeStart`, `chapterRangeEnd`) e tabelas da Fase 2 (`EventAgendaItem`, `ClubPoll`, `Notification`) já estão modelados de forma limpa e desacoplada.

---

## 2. Diagrama Entidade-Relacionamento (Visão Core)

```mermaid
erDiagram
    User ||--o{ ClubMember : "participa"
    Club ||--o{ ClubMember : "possui"
    Club ||--o{ ClubInvite : "emite"
    Club ||--o{ ClubBook : "estante"
    Book ||--o{ ClubBook : "referenciado"
    User ||--o{ UserBook : "progresso"
    Book ||--o{ UserBook : "lido_por"
    User ||--o{ Review : "escreve"
    Book ||--o{ Review : "recebe"
    Club ||--o{ Post : "publica"
    User ||--o{ Post : "autor"
    Book ||--o{ Post : "vinculado"
    Review ||--o{ Post : "compartilhada_em"
    Post ||--o{ PostImage : "contem"
    Post ||--o{ Comment : "discute"
    Comment ||--o{ Comment : "responde"
    Post ||--o{ Reaction : "reage"
    Comment ||--o{ Reaction : "reage"
    Club ||--o{ ClubEvent : "agenda"
    ClubEvent ||--o{ EventRsvp : "confirma"
    ClubEvent ||--o{ EventAgendaItem : "pauta_fase2"
    Club ||--o{ ClubPoll : "enquete_fase2"
```

---

## 3. Schema Prisma Completo (`prisma/schema.prisma`)

O schema abaixo é compatível com `@auth/prisma-adapter` (Auth.js v5), cobre **100% do MVP** e inclui as entidades estruturais da **Fase 2** marcadas explicitamente.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // Recomendado para Neon / Supabase com PgBouncer
}

// ============================================================================
// ENUMS
// ============================================================================

enum ClubPrivacy {
  PUBLIC     // Indexável, leitura livre, entrada imediata
  RESTRICTED // Indexável, vitrine/posts visíveis, entrada mediante aprovação
  PRIVATE    // noindex/nofollow, 404 para não-membros, entrada apenas por convite
}

enum ClubRole {
  OWNER
  ADMIN
  MODERATOR
  MEMBER
}

enum MembershipStatus {
  ACTIVE
  PENDING
  BANNED
}

enum BookSource {
  GOOGLE_BOOKS
  OPEN_LIBRARY
  MANUAL
}

enum ClubBookStatus {
  CURRENT
  COMPLETED
  WISHLIST
}

enum ReadingStatus {
  WANT_TO_READ
  READING
  COMPLETED
  ABANDONED
}

enum PostType {
  DISCUSSION
  REVIEW
  CHAPTER_THREAD // [FASE 2] Tópicos fixos por bloco de capítulos
  ANNOUNCEMENT
}

enum SpoilerType {
  NONE
  MANUAL  // Oculto para todos até clique explícito
  PAGE    // Desbloqueado automaticamente se UserBook.currentPage >= spoilerPage
  CHAPTER // Desbloqueado automaticamente se UserBook.currentChapter >= spoilerChapter
}

enum ReactionType {
  GOOD_THEORY    // "Boa teoria"
  DEEP_ANALYSIS  // "Análise profunda"
  MADE_ME_CRY    // "Me fez chorar"
  PLOT_TWIST     // "Que reviravolta"
  LOVED_IT       // "Amei"
  COFFEE_CHEERS  // "Brinde Fika"
}

enum EventMode {
  ONLINE
  IN_PERSON
  HYBRID
}

enum EventStatus {
  SCHEDULED
  CANCELLED
  COMPLETED
}

enum RsvpStatus {
  GOING
  MAYBE
  NOT_GOING
}

enum NotificationType {
  COMMENT_REPLY
  MENTION
  CLUB_JOIN_APPROVED
  CLUB_JOIN_REQUEST
  EVENT_CREATED
  EVENT_REMINDER
  POLL_STARTED
}

// ============================================================================
// USUÁRIOS E AUTENTICAÇÃO (Auth.js v5 / Prisma Adapter)
// ============================================================================

model User {
  id            String    @id @default(cuid())
  name          String?
  username      String?   @unique // Definido no onboarding; lowercase alfanumérico + _
  email         String?   @unique
  emailVerified DateTime?
  passwordHash  String?   // Para login opcional por email/senha (Argon2id)
  image         String?   // URL pública/R2 do avatar
  bio           String?   @db.Text
  isVerified    Boolean   @default(false) // [FASE 3] Selo BookTubers/Autores/Livrarias
  isPublicShelf Boolean   @default(true)  // Controla visibilidade da estante em /u/[username]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Auth.js
  accounts Account[]
  sessions Session[]

  // Domínio MVP
  createdClubs   Club[]       @relation("ClubCreator")
  memberships    ClubMember[]
  createdInvites ClubInvite[] @relation("InviteCreator")
  userBooks      UserBook[]
  reviews        Review[]
  posts          Post[]
  comments       Comment[]
  reactions      Reaction[]
  createdEvents  ClubEvent[]  @relation("EventCreator")
  eventRsvps     EventRsvp[]

  // Domínio Fase 2
  agendaItems            EventAgendaItem[]
  agendaVotes            EventAgendaVote[]
  createdPolls           ClubPoll[]        @relation("PollCreator")
  pollVotes              ClubPollVote[]
  notifications          Notification[]    @relation("NotificationRecipient")
  triggeredNotifications Notification[]    @relation("NotificationActor")

  @@index([username])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ============================================================================
// CATÁLOGO DE LIVROS (CACHE LOCAL DAS APIS EXTERNAS)
// ============================================================================

model Book {
  id             String     @id @default(cuid())
  slug           String     @unique // Ex: "duna-frank-herbert"
  isbn13         String?    @unique
  isbn10         String?    @unique
  googleBooksId  String?    @unique
  openLibraryKey String?    @unique

  title          String
  subtitle       String?
  authors        String[]   // Ex: ["Frank Herbert"]
  synopsis       String?    @db.Text
  coverUrl       String?
  pageCount      Int?
  publishedYear  Int?
  publisher      String?
  language       String?    @default("pt")
  categories     String[]

  // Métricas agregadas (atualizadas em transação ao criar/editar resenha pública)
  averageRating  Float      @default(0)
  ratingsCount   Int        @default(0)

  source         BookSource @default(GOOGLE_BOOKS)
  lastSyncedAt   DateTime   @default(now())
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  clubBooks   ClubBook[]
  userBooks   UserBook[]
  reviews     Review[]
  posts       Post[]
  events      ClubEvent[]
  pollOptions ClubPollOption[] // [FASE 2]

  @@index([title])
  @@index([ratingsCount(sort: Desc), averageRating(sort: Desc)])
}

// ============================================================================
// CLUBES DO LIVRO, MEMBROS, CONVITES E ESTANTE DO CLUBE
// ============================================================================

model Club {
  id          String      @id @default(cuid())
  slug        String      @unique // Ex: "clube-ficcao-cientifica"
  name        String
  description String?     @db.Text
  rules       String?     @db.Text
  avatarUrl   String?
  coverUrl    String?
  privacy     ClubPrivacy @default(PUBLIC)
  isVerified  Boolean     @default(false) // [FASE 3]
  memberCount Int         @default(1)     // Contador denormalizado para ordenação em /explorar

  creatorId String
  creator   User   @relation("ClubCreator", fields: [creatorId], references: [id], onDelete: Restrict)

  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  members       ClubMember[]
  invites       ClubInvite[]
  slugRedirects ClubSlugRedirect[]
  books         ClubBook[]
  posts         Post[]
  events        ClubEvent[]
  polls         ClubPoll[] // [FASE 2]

  @@index([privacy, deletedAt, memberCount(sort: Desc)])
  @@index([createdAt(sort: Desc)])
}

model ClubSlugRedirect {
  id        String   @id @default(cuid())
  oldSlug   String   @unique
  clubId    String
  club      Club     @relation(fields: [clubId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@index([clubId])
}

model ClubMember {
  id       String           @id @default(cuid())
  clubId   String
  userId   String
  role     ClubRole         @default(MEMBER)
  status   MembershipStatus @default(ACTIVE)
  joinedAt DateTime         @default(now())

  club Club @relation(fields: [clubId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([clubId, userId])
  @@index([userId, status])
  @@index([clubId, status, role])
}

model ClubInvite {
  id          String    @id @default(cuid())
  clubId      String
  token       String    @unique // Token criptográfico aleatório (32 bytes base64url)
  createdById String
  maxUses     Int?      // null = ilimitado
  usesCount   Int       @default(0)
  expiresAt   DateTime?
  revokedAt   DateTime?
  createdAt   DateTime  @default(now())

  club      Club @relation(fields: [clubId], references: [id], onDelete: Cascade)
  createdBy User @relation("InviteCreator", fields: [createdById], references: [id], onDelete: Cascade)

  @@index([clubId, revokedAt])
}

model ClubBook {
  id             String         @id @default(cuid())
  clubId         String
  bookId         String
  status         ClubBookStatus @default(WISHLIST)
  orderIndex     Int            @default(0)
  startedAt      DateTime?
  finishedAt     DateTime?

  // [FASE 2] Metas e cronograma de leitura coletiva
  targetFinishAt DateTime?
  weeklyPageGoal Int?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  club Club @relation(fields: [clubId], references: [id], onDelete: Cascade)
  book Book @relation(fields: [bookId], references: [id], onDelete: Restrict)

  @@unique([clubId, bookId])
  @@index([clubId, status, updatedAt(sort: Desc)])
  @@index([bookId, status]) // Otimiza consulta "Clubes lendo este livro" em /livro/[slug]
}

// ============================================================================
// ESTANTE PESSOAL, PROGRESSO DE LEITURA E RESENHAS
// ============================================================================

model UserBook {
  id                 String        @id @default(cuid())
  userId             String
  bookId             String
  status             ReadingStatus @default(WANT_TO_READ)
  currentPage        Int           @default(0)
  currentChapter     Int?
  totalPagesOverride Int?          // Caso a edição física/Kindle do usuário tenha total diferente
  startedAt          DateTime?
  finishedAt         DateTime?
  progressUpdatedAt  DateTime      @default(now())

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  book Book @relation(fields: [bookId], references: [id], onDelete: Restrict)

  @@unique([userId, bookId]) // Lookup O(1) para o motor SpoilerGuard
  @@index([userId, status, progressUpdatedAt(sort: Desc)])
  @@index([bookId, status, currentPage]) // [FASE 2] Agregação de progresso coletivo
}

model Review {
  id         String   @id @default(cuid())
  userId     String
  bookId     String
  rating     Int      // 1 a 5 (validado via Zod + CHECK constraint no PostgreSQL)
  title      String?
  content    String   @db.Text
  hasSpoiler Boolean  @default(false)
  isPublic   Boolean  @default(true) // Exibe em /livro/[slug] e /u/[username]

  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  book  Book   @relation(fields: [bookId], references: [id], onDelete: Restrict)
  posts Post[] // Permite compartilhar a mesma resenha em 1..N clubes

  @@unique([userId, bookId])
  @@index([bookId, isPublic, deletedAt, createdAt(sort: Desc)])
  @@index([userId, deletedAt, createdAt(sort: Desc)])
}

// ============================================================================
// FEED DE POSTS, MÍDIA, TRAVA DE SPOILERS, COMENTÁRIOS E REAÇÕES
// ============================================================================

model Post {
  id       String   @id @default(cuid())
  clubId   String
  authorId String
  bookId   String?
  reviewId String?  // Preenchido quando o post compartilha uma Review canônica

  type     PostType @default(DISCUSSION)
  title    String
  content  String   @db.Text
  isPinned Boolean  @default(false)

  // Trava de Spoilers (avaliada exclusivamente no servidor pelo SpoilerGuard)
  isSpoiler      Boolean     @default(false)
  spoilerType    SpoilerType @default(NONE)
  spoilerPage    Int?
  spoilerChapter Int?
  spoilerLabel   String?     // Ex: "A partir da página 145" ou "Final do Capítulo 8"

  // [FASE 2] Tópicos fixos organizados por blocos de capítulos
  chapterRangeStart Int?
  chapterRangeEnd   Int?

  // Contadores denormalizados para performance de feed
  commentCount  Int @default(0)
  reactionCount Int @default(0)

  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  club      Club        @relation(fields: [clubId], references: [id], onDelete: Cascade)
  author    User        @relation(fields: [authorId], references: [id], onDelete: Cascade)
  book      Book?       @relation(fields: [bookId], references: [id], onDelete: SetNull)
  review    Review?     @relation(fields: [reviewId], references: [id], onDelete: SetNull)
  images    PostImage[]
  comments  Comment[]
  reactions Reaction[]

  // Feed principal: posts fixados no topo + ordenação cronológica descendente (cursor)
  @@index([clubId, deletedAt, isPinned(sort: Desc), createdAt(sort: Desc), id(sort: Desc)])
  // Filtro por livro dentro do clube
  @@index([clubId, bookId, deletedAt, createdAt(sort: Desc)])
  // Atividade do autor
  @@index([authorId, deletedAt, createdAt(sort: Desc)])
}

model PostImage {
  id         String   @id @default(cuid())
  postId     String
  storageKey String   // Chave no Cloudflare R2 (usada para deleção e presigned URLs de spoiler)
  url        String   // URL pública (usada apenas quando não é spoiler/privado)
  altText    String?
  width      Int?
  height     Int?
  blurHash   String?
  position   Int      @default(0)
  createdAt  DateTime @default(now())

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId, position])
}

model Comment {
  id       String @id @default(cuid())
  postId   String
  authorId String

  // Suporte a comentários aninhados (até 3 níveis na UI)
  parentId String?
  rootId   String? // ID do comentário raiz para busca em 1 query da thread
  depth    Int     @default(0)

  content String @db.Text

  // Trava de spoiler individual no comentário
  isSpoiler      Boolean     @default(false)
  spoilerType    SpoilerType @default(NONE)
  spoilerPage    Int?
  spoilerChapter Int?

  reactionCount Int @default(0)

  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?

  post        Post       @relation(fields: [postId], references: [id], onDelete: Cascade)
  author      User       @relation(fields: [authorId], references: [id], onDelete: Cascade)
  parent      Comment?   @relation("CommentReplies", fields: [parentId], references: [id], onDelete: Cascade)
  replies     Comment[]  @relation("CommentReplies")
  root        Comment?   @relation("CommentRoot", fields: [rootId], references: [id], onDelete: Cascade)
  descendants Comment[]  @relation("CommentRoot")
  reactions   Reaction[]

  @@index([postId, deletedAt, parentId, createdAt(sort: Asc)])
  @@index([postId, rootId, createdAt(sort: Asc)])
  @@index([authorId, createdAt(sort: Desc)])
}

model Reaction {
  id        String       @id @default(cuid())
  userId    String
  postId    String?
  commentId String?
  type      ReactionType
  createdAt DateTime     @default(now())

  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  post    Post?    @relation(fields: [postId], references: [id], onDelete: Cascade)
  comment Comment? @relation(fields: [commentId], references: [id], onDelete: Cascade)

  @@unique([userId, postId, type])
  @@unique([userId, commentId, type])
  @@index([postId, type])
  @@index([commentId, type])
}

// ============================================================================
// EVENTOS ("FIKAS") E RSVP
// ============================================================================

model ClubEvent {
  id          String      @id @default(cuid())
  clubId      String
  creatorId   String
  bookId      String?
  title       String
  description String?     @db.Text
  activities  String[]    // Lista ordenada de atividades planejadas para o encontro
  mode        EventMode   @default(ONLINE)

  // Localização / Link (meetingUrl e endereço restrito ocultos de não-membros)
  locationName    String? // Ex: "Livraria da Vila - Vila Madalena"
  locationAddress String?
  meetingUrl      String? // Link Meet / Zoom / Discord

  startsAt     DateTime
  endsAt       DateTime?
  maxAttendees Int?
  status       EventStatus @default(SCHEDULED)
  goingCount   Int         @default(0) // Contador denormalizado

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  club        Club              @relation(fields: [clubId], references: [id], onDelete: Cascade)
  creator     User              @relation("EventCreator", fields: [creatorId], references: [id], onDelete: Restrict)
  book        Book?             @relation(fields: [bookId], references: [id], onDelete: SetNull)
  rsvps       EventRsvp[]
  agendaItems EventAgendaItem[] // [FASE 2]

  @@index([clubId, status, startsAt(sort: Asc)])
  @@index([startsAt]) // Útil para job de lembretes (Fase 2)
}

model EventRsvp {
  id         String     @id @default(cuid())
  eventId    String
  userId     String
  status     RsvpStatus @default(GOING)
  remindedAt DateTime?  // [FASE 2] Controle de envio de lembrete
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt

  event ClubEvent @relation(fields: [eventId], references: [id], onDelete: Cascade)
  user  User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([eventId, userId])
  @@index([eventId, status])
  @@index([userId, status])
}

// ============================================================================
// ESTRUTURAS PREPARADAS PARA FASE 2 (RETENÇÃO E PROFUNDIDADE)
// ============================================================================

// [FASE 2] Pauta colaborativa nos eventos
model EventAgendaItem {
  id        String   @id @default(cuid())
  eventId   String
  authorId  String
  topic     String
  voteCount Int      @default(0)
  createdAt DateTime @default(now())

  event  ClubEvent         @relation(fields: [eventId], references: [id], onDelete: Cascade)
  author User              @relation(fields: [authorId], references: [id], onDelete: Cascade)
  votes  EventAgendaVote[]

  @@index([eventId, voteCount(sort: Desc)])
}

model EventAgendaVote {
  id           String   @id @default(cuid())
  agendaItemId String
  userId       String
  createdAt    DateTime @default(now())

  agendaItem EventAgendaItem @relation(fields: [agendaItemId], references: [id], onDelete: Cascade)
  user       User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([agendaItemId, userId])
}

// [FASE 2] Enquetes nativas de escolha do próximo livro
model ClubPoll {
  id          String    @id @default(cuid())
  clubId      String
  creatorId   String
  title       String
  description String?
  closesAt    DateTime
  isClosed    Boolean   @default(false)
  createdAt   DateTime  @default(now())

  club    Club             @relation(fields: [clubId], references: [id], onDelete: Cascade)
  creator User             @relation("PollCreator", fields: [creatorId], references: [id], onDelete: Restrict)
  options ClubPollOption[]
  votes   ClubPollVote[]

  @@index([clubId, isClosed, closesAt])
}

model ClubPollOption {
  id        String @id @default(cuid())
  pollId    String
  bookId    String
  voteCount Int    @default(0)

  poll  ClubPoll       @relation(fields: [pollId], references: [id], onDelete: Cascade)
  book  Book           @relation(fields: [bookId], references: [id], onDelete: Restrict)
  votes ClubPollVote[]

  @@unique([pollId, bookId])
  @@index([pollId, voteCount(sort: Desc)])
}

model ClubPollVote {
  id        String   @id @default(cuid())
  pollId    String
  optionId  String
  userId    String
  createdAt DateTime @default(now())

  poll   ClubPoll       @relation(fields: [pollId], references: [id], onDelete: Cascade)
  option ClubPollOption @relation(fields: [optionId], references: [id], onDelete: Cascade)
  user   User           @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([pollId, userId]) // 1 voto por membro na enquete
}

// [FASE 2] Sistema de notificações in-app e e-mail
model Notification {
  id          String           @id @default(cuid())
  recipientId String
  actorId     String?
  type        NotificationType
  title       String
  body        String?
  targetUrl   String           // Ex: "/c/duna-club/post/ck123#comment-456"
  readAt      DateTime?
  createdAt   DateTime         @default(now())

  recipient User  @relation("NotificationRecipient", fields: [recipientId], references: [id], onDelete: Cascade)
  actor     User? @relation("NotificationActor", fields: [actorId], references: [id], onDelete: SetNull)

  @@index([recipientId, readAt, createdAt(sort: Desc)])
}
```

---

## 4. Constraints SQL Extras e Índices Avançados (Migration Customizada)

O Prisma não expressa nativamente `CHECK constraints`, índices parciais ou índices GIN de busca textual. Na primeira migração SQL customizada (`prisma/migrations/.../migration.sql`), adicionar:

```sql
-- 1. Extensão para busca fuzzy rápida (títulos de livros e nomes de clubes)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_book_title_trgm ON "Book" USING GIN ("title" gin_trgm_ops);
CREATE INDEX idx_club_name_trgm  ON "Club" USING GIN ("name" gin_trgm_ops);

-- 2. Integridade exclusiva em Reaction (deve apontar para Post OU Comment, nunca ambos ou nenhum)
ALTER TABLE "Reaction"
  ADD CONSTRAINT chk_reaction_target
  CHECK (("postId" IS NOT NULL AND "commentId" IS NULL) OR ("postId" IS NULL AND "commentId" IS NOT NULL));

-- 3. Faixa válida de nota em Review (1 a 5 estrelas)
ALTER TABLE "Review"
  ADD CONSTRAINT chk_review_rating
  CHECK ("rating" >= 1 AND "rating" <= 5);

-- 4. Consistência de página/capítulo positivo em progresso e spoilers
ALTER TABLE "UserBook"
  ADD CONSTRAINT chk_user_book_page_non_negative
  CHECK ("currentPage" >= 0 AND ("currentChapter" IS NULL OR "currentChapter" >= 0));

ALTER TABLE "Post"
  ADD CONSTRAINT chk_post_spoiler_values
  CHECK (("spoilerPage" IS NULL OR "spoilerPage" > 0) AND ("spoilerChapter" IS NULL OR "spoilerChapter" > 0));
```

---

## 5. Guia Rápido de Índices por Caso de Uso Crítico

| Caso de Uso / Query | Índice Utilizado | Benefício |
| :--- | :--- | :--- |
| **Feed do Clube** (fixados no topo + paginação por cursor) | `Post(clubId, deletedAt, isPinned DESC, createdAt DESC, id DESC)` | Evita `OFFSET` lento e sort em memória (*filesort*). |
| **Lookup de Progresso para Spoilers** (`WHERE userId = ? AND bookId IN (...)`) | `UserBook(userId, bookId)` (Unique) | 1 query em lote com *Index Only Scan* em < 2ms. |
| **Rotas por Slug** (`/c/[slug]`, `/livro/[slug]`, `/u/[username]`) | Unique B-Tree em `Club.slug`, `Book.slug`, `User.username` | Resolução O(log n) instantânea em toda requisição SSR. |
| **Página `/livro/[slug]` ("Clubes lendo")** | `ClubBook(bookId, status)` + filtro `Club.privacy != 'PRIVATE'` | Evita full scan na tabela de estantes dos clubes. |
| **Descoberta `/explorar`** | `Club(privacy, deletedAt, memberCount DESC)` + GIN `pg_trgm` | Ordenação por relevância/popularidade e busca parcial sem Elasticsearch no MVP. |
| **Agenda `/c/[slug]/eventos`** | `ClubEvent(clubId, status, startsAt ASC)` | Separação imediata entre próximos encontros e histórico. |
| **Progresso Coletivo (Fase 2)** | `UserBook(bookId, status, currentPage)` | Cálculo de média/percentis de leitura do grupo via agregação indexada. |
