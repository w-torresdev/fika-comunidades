# ☕ Fika — Comunidades de Clubes do Livro

> *Sua pausa para ler e debater em comunidade.*

O **Fika** é uma plataforma web fullstack voltada para clubes do livro. Inspirado no conceito sueco de fazer uma pausa para um café e uma boa conversa, o projeto une a estrutura de comunidades e discussões organizadas no estilo **Reddit** com acompanhamento de leitura e resenhas no estilo **Skoob/Goodreads**.

---

## ✨ Principais Funcionalidades

- **Comunidades (Clubes do Livro):** Crie e gerencie clubes com três níveis de privacidade (**Público**, **Restrito** e **Privado** com bloqueio de indexação).
- **Trava Inteligente de Spoilers:** Vincule postagens a um livro e a uma página/capítulo específico. O conteúdo é protegido no servidor e ocultado automaticamente para quem ainda não chegou naquele ponto da leitura ou está deslogado.
- **Acompanhamento de Leitura e Estantes:** Marque o livro atual, a página em que parou e mantenha tanto sua estante pessoal quanto a estante coletiva do clube (livro atual, histórico e próximos títulos).
- **Discussões e Resenhas:** Publique análises, fotos e resenhas no clube e no perfil pessoal, com comentários aninhados e reações temáticas.
- **Eventos (Encontros do Clube):** Agende encontros presenciais ou online com data, atividades planejadas e confirmação de presença (RSVP).
- **SEO Nativo:** Clubes públicos, páginas de livros e resenhas abertas são renderizados no servidor para indexação orgânica, exigindo login apenas para interagir.

---

## 🛠️ Stack Tecnológica

- **Framework:** [Next.js](https://nextjs.org/) (App Router, Server Components & Server Actions)
- **Linguagem:** TypeScript (`strict`)
- **Estilização:** [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **Banco de Dados & ORM:** PostgreSQL + [Prisma](https://www.prisma.io/)
- **Validação:** [Zod](https://zod.dev/)
- **Autenticação:** Auth.js
- **Catálogo de Livros:** Google Books API (com cache local no banco)

---

## 🗺️ Estrutura de Rotas

| Rota | Descrição |
| :--- | :--- |
| `/explorar` | Vitrine de clubes públicos e livros em alta |
| `/c/[slug]` | Página principal do clube (feed, livro atual e membros) |
| `/c/[slug]/post/[id]` | Discussão individual com comentários e trava de spoiler |
| `/c/[slug]/eventos` | Agenda, atividades e confirmação de presença dos encontros |
| `/livro/[slug]` | Página agregadora do livro (sinopse, clubes lendo e resenhas públicas) |
| `/u/[username]` | Perfil do leitor, estante pessoal e resenhas |

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- Node.js 20+
- PostgreSQL (local ou via Supabase/Neon)

### Passo a passo

1. Clone o repositório:
```bash
git clone [https://github.com/w-torresdev/fika-comunidades.git](https://github.com/w-torresdev/fika-comunidades.git)
cd fika-comunidades
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```
Preencha o arquivo `.env` com a `DATABASE_URL` e as chaves de autenticação/APIs configuradas no projeto.

4. Execute as migrations do banco de dados:
```bash
npx prisma migrate dev
```

5. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

Acesse `http://localhost:3000` no navegador.

---

## 📌 Roadmap

- [ ] **Fase 1 (MVP):** Autenticação, catálogo de livros com cache, clubes públicos/privados, perfil e estante, progresso de leitura, feed com imagens, trava de spoilers no servidor e eventos básicos.
- [ ] **Fase 2 (Retenção):** Cronograma de leitura com progresso coletivo, pauta colaborativa nos eventos, enquetes nativas para o próximo livro e notificações.
- [ ] **Fase 3 (Crescimento):** Cards compartilháveis de citações para redes sociais, estatísticas avançadas de leitura e clubes verificados.

---

## 📚 Documentação Interna

A arquitetura e o planejamento detalhado ficam em `/docs`:
- `docs/PRD.md` — Requisitos de produto e regras de negócio
- `docs/ARCHITECTURE.md` — Arquitetura Next.js, rotas e estratégia de SEO
- `docs/DATABASE_SCHEMA.md` — Modelagem do banco de dados
- `docs/IMPLEMENTATION_PLAN.md` — Plano de implementação por fases

---

## 📄 Licença e Direitos Autorais

**Copyright (c) 2026 William Torres. Todos os direitos reservados (All Rights Reserved).**

Este repositório é público estritamente para fins de **portfólio, estudo de arquitetura e avaliação técnica**.

Não é permitido copiar, modificar, redistribuir, hospedar ou utilizar este código-fonte (no todo ou em parte) para fins comerciais ou projetos derivados sem autorização prévia e expressa por escrito do autor.
