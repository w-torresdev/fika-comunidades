# Fika — Product Requirements Document (PRD)

**Versão:** 1.0  
**Status:** Aprovado para Implementação  
**Domínio:** Rede Social e Plataforma de Comunidades para Clubes do Livro  

---

## 1. Visão do Produto e Proposta de Valor

O **Fika** (inspirado no conceito sueco de fazer uma pausa para um café e uma boa conversa) é uma plataforma web de comunidades literárias que une:

1. **Comunidades e fóruns organizados (estilo Reddit):** cada clube do livro opera como uma comunidade independente com identidade própria, moderação, regras, estante coletiva, feed de discussões e agenda de encontros.
2. **Acompanhamento de leitura e resenhas (estilo Skoob/Goodreads):** perfis pessoais com estante literária, marcação precisa de progresso (página/capítulo) e resenhas que podem existir simultaneamente no perfil pessoal, na página global do livro e nos clubes do leitor.

### Problema Resolvido
Hoje, clubes do livro sofrem com a fragmentação entre grupos desorganizados de WhatsApp (onde spoilers vazam facilmente e debates se perdem), planilhas no Google Drive (para cronogramas e votações) e servidores complexos no Discord. O Fika centraliza a jornada completa da leitura coletiva em um ambiente organizado, livre de spoilers acidentais e altamente descobrível via busca orgânica (SEO).

### Pilar Estratégico: Aquisição Orgânica via SEO (Public-First, Auth-to-Interact)
- **Visitantes deslogados** navegam livremente por clubes públicos, vitrines de clubes restritos, discussões abertas, páginas agregadoras de livros (`/livro/[slug]`), perfis públicos e resenhas.
- **Qualquer ação de gravação ou interação** (criar clube, participar de clube, publicar post, comentar, reagir, confirmar presença em evento, registrar progresso de leitura ou avaliar um livro) exige autenticação.
- Cada clube público, discussão, página de livro e resenha funciona como uma landing page orgânica indexável no Google, com metadados ricos e cartões Open Graph dinâmicos.

---

## 2. Personas Principais

| Persona | Perfil | Necessidade Principal |
| :--- | :--- | :--- |
| **Leitor Visitante (Orgânico)** | Chega via Google buscando resenha de um livro ou um clube de leitura específico. | Ler opiniões sem pop-ups invasivos, descobrir clubes ativos do livro de interesse e não tomar spoilers. |
| **Leitor Membro** | Participa de 1 a 5 clubes e acompanha sua meta anual de leitura. | Registrar página atual, debater capítulos sem medo de spoilers, confirmar presença nos encontros e manter sua estante pessoal. |
| **Organizador / Admin de Clube** | Cria e modera um clube (amigos, livraria, BookTuber ou temático). | Gerenciar privacidade/convites, definir o livro do mês, moderar discussões, organizar encontros ("Fikas") e manter o engajamento do grupo. |

---

## 3. Escopo por Fases

### 3.1 Fase 1 — MVP (Validação do Núcleo da Experiência)
Objetivo: entregar um produto enxuto, rápido, indexável e completo o suficiente para que clubes reais migrem do WhatsApp/Discord para o Fika.

1. **Autenticação e Conta de Usuário**
   - Cadastro e login (OAuth Google + Email/Senha ou Magic Link).
   - Onboarding mínimo: escolha de `@username` único, nome de exibição e avatar.
   - Proteção de todas as mutações via sessão no servidor.
2. **Catálogo de Livros com Cache Local**
   - Busca de livros integrada à Google Books API (com fallback para Open Library).
   - Persistência sob demanda (cache local no PostgreSQL) de metadados: título, autores, sinopse, ISBN, capa, total de páginas e slug canônico.
   - Página pública agregadora `/livro/[slug]` exibindo sinopse, ficha técnica, clubes públicos/restritos que estão lendo o livro e resenhas públicas.
3. **Gestão de Clubes e Privacidade**
   - Qualquer usuário autenticado pode criar um clube (`/novo-clube`), configurando nome, slug, descrição, capa, avatar e nível de privacidade (`PUBLIC`, `RESTRICTED`, `PRIVATE`).
   - Gestão de membros e cargos (`OWNER`, `ADMIN`, `MODERATOR`, `MEMBER`), aprovação de solicitações (clubes restritos) e geração/revogação de links de convite (clubes privados).
   - Estante do Clube: definição do **livro atual**, lista de **próximas leituras/desejos** e registro básico de **livros lidos**.
4. **Perfil Pessoal, Estante e Progresso de Leitura**
   - Página `/u/[username]` com bio, avatar, estante pessoal (`Quero Ler`, `Lendo`, `Lido`, `Abandonado`), livro(s) atual(is) com progresso e resenhas publicadas.
   - Registro rápido de progresso: página atual e/ou capítulo atual para cada livro em leitura.
5. **Feed do Clube, Discussões, Resenhas e Interações**
   - Criação de posts no clube com suporte a texto (Markdown seguro), upload de imagens (até 4 imagens por post) e vínculo opcional a um livro.
   - Publicação de **Resenhas** (nota de 1 a 5 estrelas + texto) no perfil pessoal/página do livro, com opção de compartilhar simultaneamente no feed de um clube do qual o usuário participa.
   - Comentários aninhados (até 3 níveis visuais de profundidade) com suporte à marcação de spoiler em comentários individuais.
   - Reações temáticas literárias nos posts e comentários (ex.: *Boa teoria*, *Análise profunda*, *Me fez chorar*, *Plot twist*, *Amei*).
   - Moderação básica: fixar post no topo do clube, remover post/comentário e banir/remover membro.
6. **Sistema de Trava de Spoilers (Server-Side Secure)**
   - Ao criar post/comentário, o autor pode ativar a trava de spoiler de forma **manual** (spoiler genérico) ou **vinculada ao livro + página ou capítulo** (ex.: *Página 145* ou *Capítulo 8*).
   - Ocultamento automático no servidor para visitantes deslogados e para membros cujo progresso registrado no livro seja inferior ao marcador do spoiler.
   - Liberação sob demanda via Server Action (revelação pontual ou atualização direta do progresso de leitura).
7. **Módulo de Eventos ("Fikas") — Essencial**
   - Listagem e criação de eventos em `/c/[slug]/eventos` por Admins/Moderadores.
   - Campos: título, descrição, data/hora de início e fim, livro relacionado (opcional), lista de atividades planejadas, modalidade (`Presencial` com endereço ou `Online` com link para Meet/Zoom/Discord).
   - Sistema de confirmação de presença (RSVP: *Vou*, *Talvez*, *Não vou*) com lista de participantes visível aos membros.
8. **Descoberta e SEO Técnico**
   - Página `/explorar` com busca e descoberta de clubes públicos/restritos e livros em alta.
   - SSR/ISR, `generateMetadata`, Open Graph dinâmico (`opengraph-image`), JSON-LD, `sitemap.xml` e `robots.txt`.

---

### 3.2 Fase 2 — Retenção e Profundidade
Objetivo: aumentar frequência de retorno semanal e consolidar a leitura sincronizada em grupo.

1. **Refinamento da Trava Automática de Spoilers**
   - Estimativa inteligente de conversão página ↔ capítulo e percentual (`%` lido) para lidar com edições diferentes do mesmo livro (ex.: edição física vs. Kindle).
   - Preferência global do leitor para modo estrito de spoilers (ocultar até menções a livros na lista "Quero Ler").
2. **Cronogramas e Barra de Progresso Coletiva**
   - Definição de metas semanais de páginas/capítulos no livro atual do clube.
   - Barra de progresso coletiva anônima/agregada mostrando o ritmo médio do clube e marcos (checkpoints).
   - Tópicos fixos automáticos organizados por blocos de capítulos (ex.: *Capítulos 1–5*, *Capítulos 6–10*).
3. **Eventos Avançados: Pauta Colaborativa e Lembretes**
   - Pauta colaborativa: membros enviam perguntas/temas antes do encontro e votam nos mais relevantes para ordenar a discussão do dia.
   - Lembretes automáticos por e-mail / notificação in-app (24h e 1h antes do evento) e exportação `.ics` (Google Calendar / Apple Calendar).
4. **Enquetes Nativas de Próximo Livro**
   - Criação de votações no clube puxando livros diretamente do catálogo (capa, sinopse e páginas) com data de encerramento e promoção automática do vencedor para a estante do clube.
5. **Histórico Completo da Estante do Clube**
   - Linha do tempo de leituras passadas com nota média do clube, total de discussões geradas e participantes daquela leitura.
6. **Sistema de Notificações**
   - Centro de notificações in-app e digest por e-mail (respostas a comentários, menções `@username`, aprovação em clube restrito, novos eventos e lembretes).

---

### 3.3 Fase 3 — Futuro, Viralização e Escala (Fora do Escopo Inicial)
Objetivo: expansão orgânica em redes sociais, autoridade no mercado editorial e sustentabilidade financeira (monetização explicitamente fora das Fases 1 e 2).

1. **Viralização Social:** gerador nativo de cards compartilháveis de citações, progresso de leitura e resenhas formatados para Instagram Stories e TikTok (9:16).
2. **Gamificação e Analytics:** badges literários, retrospectiva anual do leitor e do clube ("Fika Wrapped"), estatísticas avançadas (páginas/dia, gêneros favoritos, ritmo por mês).
3. **Selo de Verificação:** perfis e clubes verificados para BookTubers, BookTokers, autores independentes, editoras e livrarias físicas.
4. **Monetização Futura (somente após tração comprovada):**
   - Links de afiliados (Amazon, livrarias parceiras) nas páginas `/livro/[slug]`.
   - Clubes pagos / assinaturas com comissão da plataforma (ex.: clubes exclusivos de criadores).
   - Plano Pro para administradores de grandes comunidades (analytics avançado, customização visual, moderação automatizada).

---

## 4. Regras de Negócio Críticas

### 4.1 Matriz de Permissões (RBAC)

> **Legenda:** ✅ Permitido | 🔒 Condicional (ver nota) | ❌ Negado

| Ação / Recurso | Visitante Deslogado | Autenticado (Não-Membro) | Membro (`MEMBER`) | Moderador (`MODERATOR`) | Admin / Dono (`ADMIN` / `OWNER`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Navegar em `/explorar` e `/livro/[slug]` | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver perfil público `/u/[username]` | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver clube **Público** (vitrine, feed, estante, eventos) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver clube **Restrito** (vitrine, feed público, estante) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver clube **Privado** | ❌ (`404`) | ❌ (`404`)¹ | ✅ | ✅ | ✅ |
| Entrar em clube **Público** | ❌ (Login) | ✅ (Imediato) | — | — | — |
| Solicitar entrada em clube **Restrito** | ❌ (Login) | ✅ (Cria `PENDING`) | — | — | — |
| Entrar em clube **Privado** via link de convite | ❌ (Login²) | ✅ (Com token válido) | — | — | — |
| Criar um novo clube | ❌ (Login) | ✅ | ✅ | ✅ | ✅ |
| Atualizar própria estante e progresso de leitura | ❌ (Login) | ✅ | ✅ | ✅ | ✅ |
| Publicar resenha pessoal (`/livro/[slug]`) | ❌ (Login) | ✅ | ✅ | ✅ | ✅ |
| Criar post, comentar ou reagir em um clube | ❌ (Login) | ❌ | ✅ | ✅ | ✅ |
| Revelar spoiler em post/comentário visível | ❌ (Login)³ | ✅³ | ✅ | ✅ | ✅ |
| Ver link da chamada online (`meetingUrl`) de evento | ❌⁴ | ❌⁴ | ✅ | ✅ | ✅ |
| Confirmar presença (RSVP) em evento do clube | ❌ (Login) | ❌ | ✅ | ✅ | ✅ |
| Editar/apagar **próprio** post ou comentário | ❌ | ❌ | ✅ | ✅ | ✅ |
| Fixar post, remover post/comentário de terceiros | ❌ | ❌ | ❌ | ✅ | ✅ |
| Aprovar/rejeitar solicitações e banir `MEMBER` | ❌ | ❌ | ❌ | ✅ | ✅ |
| Criar/editar eventos e gerenciar estante do clube | ❌ | ❌ | ❌ | ✅ | ✅ |
| Gerar/revogar links de convite | ❌ | ❌ | ❌ | ✅ | ✅ |
| Promover/rebaixar cargos (`MODERATOR`/`ADMIN`) | ❌ | ❌ | ❌ | ❌ | ✅ |
| Editar privacidade, slug e configurações do clube | ❌ | ❌ | ❌ | ❌ | ✅ |
| Transferir propriedade ou excluir o clube | ❌ | ❌ | ❌ | ❌ | ✅ (`OWNER` apenas) |

**Notas da Matriz:**
1. Em clubes **Privados**, qualquer requisição sem vínculo `ACTIVE` retorna `404 Not Found` (nunca `403`), evitando enumeração de slugs privados. A única exceção é a rota explícita `/c/[slug]/convite/[token]` com token válido.
2. Visitantes deslogados que abrem um link de convite válido veem uma tela neutra de convite (sem expor posts/membros) com redirecionamento pós-login para aceitar o convite.
3. Visitantes deslogados nunca recebem texto de spoiler no HTML inicial e devem fazer login para revelar spoilers (alinhado à regra *Auth-to-Interact*). Usuários autenticados podem revelar spoilers de posts/comentários em clubes que têm permissão de visualizar via Server Action (`revealPostSpoilerAction`) ou atualizando seu progresso de leitura.
4. O link de videoconferência (`meetingUrl`) e o endereço completo de encontros presenciais em residências/espaços fechados só são exibidos para membros `ACTIVE` (visitantes veem apenas cidade/bairro ou indicador "Encontro online exclusivo para membros") para evitar invasões ("Zoombombing") e exposição de dados sensíveis.

---

### 4.2 Comportamento dos 3 Níveis de Privacidade de Clubes

| Dimensão | Público (`PUBLIC`) | Restrito (`RESTRICTED`) | Privado (`PRIVATE`) |
| :--- | :--- | :--- | :--- |
| **Listagem em `/explorar` e busca interna** | Sim | Sim (com badge "Requer aprovação") | **Não** |
| **Exibição em `/livro/[slug]` ("Clubes lendo")** | Sim | Sim | **Não** |
| **Inclusão no `sitemap.xml`** | Sim (clube + posts públicos) | Sim (clube + posts públicos) | **Nunca** |
| **Meta `robots` e HTTP `X-Robots-Tag`** | `index, follow` | `index, follow` | **`noindex, nofollow, noarchive`** |
| **Geração de Open Graph (`opengraph-image`)** | Dinâmico com nome, capa e livro atual | Dinâmico com nome, capa e livro atual | **Bloqueado** (retorna 404 ou card genérico Fika sem metadados do clube) |
| **Leitura de posts por não-membros** | Liberada (respeitando trava de spoilers) | Liberada (respeitando trava de spoilers) | **Bloqueada (`404`)** |
| **Ingresso de novos membros** | 1 clique (imediato) | Solicitação → fila de aprovação de Mod/Admin | Somente via link/token de convite válido |
| **Resenhas compartilhadas no clube** | Aparece no clube e (se autor permitir) em `/livro/[slug]` | Aparece no clube e em `/livro/[slug]` | Resenha do clube fica isolada; apenas a resenha pública do perfil (se o autor marcar como pública) aparece em `/livro/[slug]` |

> **Regra de Mudança de Privacidade:** Caso um administrador altere um clube de `PUBLIC`/`RESTRICTED` para `PRIVATE`, o sistema dispara imediatamente a revalidação das tags de cache do clube, de seus posts e dos livros associados, removendo-o do sitemap e passando a responder `noindex, nofollow` e `404` para não-membros.

---

### 4.3 Especificação de Segurança da Trava de Spoilers (Zero-Leak Server-Side)

A proteção contra spoilers é um **requisito de segurança de integridade da aplicação**, não apenas um efeito visual de CSS (`blur-md`).

#### Regras Obrigatórias
1. **Avaliação Exclusiva no Servidor:** a decisão `canViewSpoiler: boolean` é computada exclusivamente em Server Components / camada de serviço antes da serialização de props para Client Components.
2. **Proibição de Vazamento no HTML e Payload RSC:**
   - Quando `canViewSpoiler === false`, os campos sensíveis (`content`, `images`, `excerpt`) **NÃO podem ser enviados** ao cliente — nem ocultos no DOM, nem em atributos `data-*`, nem no payload Flight do React Server Components (`__next_f`).
   - O objeto enviado ao cliente deve passar por um DTO redatado (`RedactedPostDTO`):
     ```ts
     {
       id: string;
       isSpoilerRedacted: true;
       content: null;
       images: []; // nunca envia URLs reais; no máximo contagem de imagens
       imageCount: number;
       spoilerMeta: {
         bookId: string | null;
         bookTitle: string | null;
         spoilerType: 'MANUAL' | 'PAGE' | 'CHAPTER';
         spoilerPage: number | null;
         spoilerChapter: number | null;
         spoilerLabel: string | null; // ex: "A partir da pág. 145"
       };
     }
     ```
3. **Lógica de Desbloqueio Automático:**
   - **Autor do post/comentário:** sempre visualiza (`canViewSpoiler = true`).
   - **Moderador/Admin em modo moderação:** vê o aviso de spoiler por padrão (para não tomar spoiler involuntário como leitor), com botão de revelação explícita.
   - **Visitante deslogado:** sempre `canViewSpoiler = false`.
   - **Usuário autenticado:**
     - Se `spoilerType === 'MANUAL'`: `canViewSpoiler = false` (sempre exige clique explícito para revelar).
     - Se `spoilerType === 'PAGE'`: `canViewSpoiler = true` **somente se** existir registro em `UserBook` para `(userId, post.bookId)` com `status === 'COMPLETED'` **OU** `currentPage >= post.spoilerPage`.
     - Se `spoilerType === 'CHAPTER'`: `canViewSpoiler = true` **somente se** existir registro em `UserBook` com `status === 'COMPLETED'` **OU** `currentChapter >= post.spoilerChapter`.
4. **Revelação Sob Demanda (Server Action):**
   - O componente cliente `SpoilerGate` exibe o aviso contextual (ex.: *"Spoiler de Duna — Página 145. Você está na página 80."*).
   - O usuário tem duas ações possíveis:
     - **"Revelar mesmo assim"**: invoca `revealPostSpoilerAction(postId)` (POST Server Action), que verifica permissão de leitura do clube, aplica rate limit e retorna `{ content, images }` apenas na resposta dessa requisição (mantido em estado efêmero no cliente).
     - **"Já cheguei nessa página (atualizar progresso)"**: invoca `updateReadingProgressAction({ bookId, currentPage })` e revalida/retorna o conteúdo desbloqueado.
5. **Proteção em SEO, Metadados e Open Graph:**
   - Em `/c/[slug]/post/[id]`, se `post.isSpoiler === true`:
     - `<meta name="description">` usa texto seguro gerado pelo sistema: *"Discussão marcada como spoiler sobre [Livro] (a partir da pág. X) no clube [Clube]. Entre no Fika para participar."*
     - O título do post continua visível (por isso o formulário de criação adverte explicitamente: *"Não coloque spoilers no título"*).
     - A imagem `opengraph-image` **nunca** renderiza trecho do conteúdo nem foto anexada do post — renderiza um selo visual de "Alerta de Spoiler" + capa do livro.
     - O JSON-LD `DiscussionForumPosting` omite `articleBody` quando `isSpoiler === true`.
6. **Proteção de Mídia (Imagens com Spoiler):**
   - URLs de imagens de posts com spoiler não aparecem no HTML inicial. Apenas após a revelação via Server Action o servidor retorna as URLs (preferencialmente URLs assinadas de curta duração ou chaves não enumeráveis).

---

## 5. Requisitos Não Funcionais (Foco em SEO, Performance e Segurança)

### 5.1 SEO Técnico
| Requisito | Especificação |
| :--- | :--- |
| **Renderização** | SSR / ISR com Next.js App Router para todas as rotas públicas (`/explorar`, `/c/[slug]`, `/c/[slug]/post/[id]`, `/c/[slug]/eventos`, `/livro/[slug]`, `/u/[username]`). Nenhum conteúdo crítico de leitura depende de fetch client-side (`useEffect`). |
| **Metadados Dinâmicos** | Uso obrigatório de `generateMetadata` com `title` template (`%s \| Fika`), `description` única, `alternates.canonical`, `openGraph`, `twitter` card (`summary_large_image`) e `robots`. |
| **Open Graph Dinâmico** | `opengraph-image.tsx` (`1200x630`, `next/og`) customizado para: Clubes (nome, avatar, livro atual, contagem de membros), Posts (título, clube, selo spoiler se aplicável), Livros (capa, título, autor, nota média) e Perfis (avatar, `@username`, estatísticas públicas). |
| **Dados Estruturados (JSON-LD)** | Injeção segura de Schema.org (`Book` + `AggregateRating` em `/livro/[slug]`, `Review` em resenhas, `DiscussionForumPosting` em posts, `Event` em eventos públicos, `ProfilePage` em `/u/[username]`, `BreadcrumbList` em todas as subpáginas). |
| **URLs Semânticas** | Slugs minúsculos, sem acentos, kebab-case (`/c/clube-ficcao-cientifica`, `/livro/duna-frank-herbert`). Mudanças de slug de clube devem gravar tabela de redirecionamento (`301 Permanent Redirect`) para preservar autoridade de SEO. |
| **Indexabilidade Controlada** | `sitemap.ts` dinâmico (segmentado via `generateSitemaps` ao escalar > 50k URLs) listando apenas clubes `PUBLIC`/`RESTRICTED`, posts não deletados desses clubes, livros com atividade e perfis públicos. `robots.ts` bloqueando `/api/`, `/configuracoes`, `/novo-clube` e `/c/*/convite/*`. |

### 5.2 Performance e Core Web Vitals
- **LCP (Largest Contentful Paint):** `< 2.5s` em 4G móvel (priorizar `priority` na capa do livro / banner do clube via `next/image` com `sizes` explícito).
- **CLS (Cumulative Layout Shift):** `< 0.05` (dimensões explícitas de imagens, `next/font` com `display: 'swap'`, skeletons com altura fixa).
- **INP (Interaction to Next Paint):** `< 200ms` (Client Components pequenos nas folhas da árvore, atualizações otimistas em reações e RSVP).
- **TTFB (Time to First Byte):** `< 300ms` em páginas públicas cacheadas (ISR / Data Cache com tags).

### 5.3 Segurança, Privacidade e Confiabilidade
- **Autorização Defense-in-Depth:** toda Server Action e query sensível passa por uma camada centralizada de políticas (`ClubPolicy`, `PostPolicy`), jamais confiando apenas na ocultação de botões na UI.
- **Sanitização de Conteúdo:** Markdown renderizado sem HTML arbitrário (evitar XSS via `rehype-sanitize` ou parser restrito).
- **Rate Limiting:** proteção em endpoints de autenticação, busca de livros (proteger cota da Google Books API), criação de posts/comentários, upload de imagens e `revealPostSpoilerAction`.
- **LGPD:** exclusão de conta (anonimização de contribuições ou remoção conforme política), exportação básica de dados do leitor e consentimento claro em perfis públicos.
- **Acessibilidade (WCAG 2.1 AA):** navegação por teclado, contraste adequado, `aria-expanded`/`aria-live` na revelação de spoilers e `alt` descritivo para capas de livros e uploads.
