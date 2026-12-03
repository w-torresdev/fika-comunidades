# ☕ Fika — Comunidades de Clubes do Livro

> *Inspirado no conceito sueco de fazer uma pausa para um café e uma boa conversa.*

O **Fika** é uma plataforma web de comunidades literárias que une a organização de fóruns por clube (estilo Reddit) com o acompanhamento de leitura, estante pessoal e resenhas (estilo Skoob/Goodreads) — eliminando a bagunça de grupos de WhatsApp, planilhas no Drive e servidores de Discord.

---

## ✨ Principais Pilares

- **SEO-First (Public-First, Auth-to-Interact):** Clubes públicos, discussões, páginas de livros (`/livro/[slug]`), resenhas e perfis (`/u/[username]`) são renderizados no servidor (SSR/ISR) com metadados dinâmicos, Open Graph e JSON-LD para aquisição orgânica via Google.
- **Trava Inteligente de Spoilers (Zero-Leak Server-Side):** Conteúdos marcados como spoiler (manual, por página ou capítulo) **não são enviados no HTML inicial** para visitantes ou leitores que ainda não atingiram aquele ponto da história.
- **Privacidade em 3 Níveis:** Clubes **Públicos**, **Restritos** (vitrine pública, entrada por aprovação) e **Privados** (somente por convite, ocultos de buscas e com `noindex/nofollow`).
- **Estante e Progresso Integrados:** Estante coletiva do clube, estante pessoal do leitor com marcação de página/capítulo e resenhas em camada dupla (perfil + livro + clube).
- **Eventos ("Fikas"):** Agenda de encontros presenciais ou online com atividades planejadas e confirmação de presença (RSVP).

---

## 🛠️ Stack Tecnológica

- **Framework:** Next.js (App Router, React Server Components, Server Actions)
- **Linguagem:** TypeScript (`strict`) + Zod
- **Banco de Dados & ORM:** PostgreSQL + Prisma ORM
- **Autenticação:** Auth.js v5 (Prisma Adapter)
- **Estilização:** Tailwind CSS + shadcn/ui
- **Storage de Mídia:** Cloudflare R2 (Presigned URLs)
- **Catálogo de Livros:** Google Books API + Open Library (fallback) com cache local no PostgreSQL

---

## 📚 Documentação do Projeto

Toda a especificação de produto, arquitetura e modelagem está na pasta `docs/`:

- [`docs/PRD.md`](docs/PRD.md) — Product Requirements Document (escopo Fases 1–3, matriz RBAC, privacidade, trava de spoilers e SEO)
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Arquitetura técnica em Next.js App Router, cache/revalidação, API de livros e upload de imagens
- [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) — Modelagem relacional completa em Prisma/PostgreSQL e índices de performance
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — Plano de sprints do MVP (Sprint 0 ao Sprint 7) e diretrizes anti-dívida técnica

---

## 🚧 Status Atual

- [x] Documentação de Produto, Arquitetura, Banco de Dados e Plano de Sprints
- [ ] **Sprint 0:** Setup Next.js, Tailwind, shadcn/ui e testes base *(próximo passo)*
- [ ] **Sprint 1–7:** Implementação do MVP
