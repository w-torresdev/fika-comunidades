# Identidade visual "Marginália" — Design

**Data:** 2026-12-03
**Status:** aguardando aprovação
**Mockup de referência:** Direção A em `.superpowers/brainstorm/4178-1796327405/content/direcoes-visuais.html` (local, fora do git)

---

## 1. Intenção e porquê

A identidade atual do Fika (creme + terracota + sálvia, estilo "editorial de livraria") foi considerada genérica: "não tem autoria de nada". O dono do produto quer uma **identidade única, com efeitos e elementos que remetam a livros**, preservando só duas coisas de que gosta: **a fonte (Newsreader)** e **o logo (BrandMark)**.

A direção escolhida é **Marginália**: o Fika como um livro rabiscado por leitores. Papel creme com linha de margem de caderno, tinta azul de caneta-tinteiro, notas à mão na margem, marca-texto, orelha de página, letra capitular, notas de rodapé e fitilho marcador. Isso conversa diretamente com o produto, que é leitura em grupo, conversa sobre capítulos e trava de spoiler por página.

## 2. Metas, não-metas e anti-metas

**Metas**
- Uma linguagem visual própria e reconhecível, construída com elementos do objeto livro.
- Um kit de componentes reutilizáveis, para que as telas futuras (clube, feed, eventos, livro, explorar) já nasçam na identidade nova.
- Todas as telas existentes migradas para o kit.

**Não-metas**
- Modo escuro.
- Construir telas novas (clube, feed, eventos etc.). Só o kit precisa prever os elementos delas (`SpoilerVeil`, `ReadingProgress`).
- Mudar comportamento, rotas, dados ou textos de produto, exceto os títulos e frases da home que precisarem acompanhar o novo tom.

**Anti-metas** (fracasso mesmo que "funcione")
- **Caligrafia e efeitos espalhados pelo app de uso diário**, cansando ou atrapalhando a leitura (ver §4.3).
- **Parecer tema infantil ou scrapbook.** A Marginália é a de um leitor adulto: rabisco contido, poucos por tela.
- **Perder legibilidade ou contraste.** Todo texto precisa passar WCAG AA.
- **Pesar no carregamento.** O pilar do produto é SEO e Core Web Vitals; nada de imagens de textura pesadas nem layout shift causado por fontes.
- **O `SpoilerVeil` vazar conteúdo.** Ele é só visual: o servidor decide o que é enviado (PRD §4.3, zero-leak). O componente nunca recebe o texto escondido.

## 3. Restrições

- Next.js 16 com Turbopack, Cache Components ligado, Tailwind v4 com tokens em `@theme inline` no `src/app/globals.css`. Antes de mexer em fontes ou config, ler a documentação em `node_modules/next/dist/docs/` (AGENTS.md).
- Fontes via `next/font/google`, com `display: swap`.
- **O logo é mantido**: mesmo SVG e mesmo wordmark "Fika." em Newsreader. Só as cores mudam, com o traço em `ink-strong` e o fitilho e o ponto em `margin`.
- Respeitar `prefers-reduced-motion`: com ele ligado, as animações (marca-texto, orelha, página) aparecem no estado final, sem transição.
- Componentes de servidor por padrão. Efeitos de hover feitos em CSS puro, sem JS no cliente só por efeito.

## 4. Decisões tomadas

### 4.1 Abordagem (escolhida pelo dono)

| Abordagem | Trade-off | Decisão |
|---|---|---|
| 1. Só trocar os valores dos tokens | Rápida, mas não entrega nenhum elemento de livro e deixa nomes como `sage` e `accent` sem sentido | Descartada |
| **2. Kit primeiro, telas depois** | Uma parada a mais para revisão, mas as telas futuras já nascem consistentes | **Escolhida** |
| 3. Tudo de uma vez, tela por tela | Resultado final mais cedo, mas o kit sai inconsistente | Descartada |

Fluxo: **fase A** cria os tokens, o kit e a página de referência, e o dono aprova o kit. **Fase B** migra as telas.

### 4.2 Paleta (tokens novos substituem os antigos)

| Token | Valor | Uso |
|---|---|---|
| `paper` | `#f7f2e7` | fundo da página |
| `paper-raised` | `#fffdf7` | cards e superfícies |
| `paper-shade` | `#efe7d6` | superfícies secundárias, hover, inputs desabilitados |
| `rule` | `#e1d8c4` | bordas, divisores, folhas empilhadas |
| `ink-strong` | `#1d2433` | texto principal, botão primário |
| `ink` | `#23408e` | tinta azul: links, foco, notas à mão, capitular, progresso, ações secundárias |
| `ink-soft` | `#4a5164` | texto secundário |
| `ink-faint` | `#7a6f5c` | metadados, rodapés (verificar AA em texto pequeno; escurecer se preciso) |
| `margin` | `#c44840` | linha de margem, fitilho, ponto do logo, erros e ações destrutivas |
| `highlighter` | `#fcd34d` | marca-texto |
| `highlighter-soft` | `#fde68a` | início do degradê do marca-texto e fundo de avisos |

Os tokens antigos (`background`, `surface*`, `foreground`, `accent*`, `sage*`, `border-warm`, `ink-muted`) e os `#hex` soltos no código (hoje em 8 arquivos) são **removidos**. Nenhuma cor fica escrita direto no código, tudo passa por token. Para estado de sucesso, que antes usava `sage`, usar `ink` (ex.: badge "Público").

Textura do papel: pontilhado sutil em CSS (`radial-gradient` de 1px), sem imagem.

### 4.3 Onde entra o "rabisco" (decisão do dono: opção 1)

- **Vitrine** (home, perfil público `/u/[username]` e, no futuro, as páginas públicas de clube e livro): tudo liberado. `MarginNote` (caligrafia), `Highlight` animado, capitular, orelha, rodapé, fitilho. Limite de **no máximo 2 `MarginNote` por tela**.
- **App e fluxos** (entrar, cadastro, onboarding, configurações, 404, erro e, no futuro, feed e formulários): **papel limpo**. Papel, tinta, linha de margem, orelhas, `ChapterLabel` e rodapés são permitidos. **Sem `MarginNote` e sem `Highlight` animado.**

### 4.4 Tipografia

- **Newsreader** (mantida): títulos, textos longos, `ChapterLabel` (itálico), `Footnote`, wordmark.
- **Plus Jakarta Sans** (mantida): interface, como botões, menus, formulários e texto corrido do app.
- **Caveat** (nova, via `next/font/google`): só no `MarginNote`. Carregar só os pesos usados (500 e 700).
- **Geist Mono sai.** Os rótulos em mono maiúsculo (41 ocorrências) viram `ChapterLabel` ou `Footnote`. Números de página e contadores usam Plus Jakarta com `tabular-nums`.

### 4.5 Kit de componentes (`src/components/ui/`)

| Componente | O que é | Notas |
|---|---|---|
| `MarginNote` | Anotação em Caveat, tinta azul, levemente rotacionada, com seta curva opcional em SVG | Só na vitrine. Fica na margem esquerda no desktop e acima do bloco no mobile. Decorativo: `aria-hidden` se repetir o conteúdo |
| `Highlight` | Marca-texto que se pinta da esquerda para a direita | Anima quando entra na tela via CSS `animation-timeline: view()`, sem JS. Em navegadores sem suporte, aparece já pintado. Só na vitrine; no app, se usado, fica estático *(decisão do Claude)* |
| `PageCard` | Substitui o `Card`. Papel elevado, pilha de 2 folhas embaixo e orelha opcional no canto | A orelha cresce no hover quando o card é link. Props: `dogEar`, `stack`, `padding` |
| `ChapterLabel` | Sobretítulo em Newsreader itálico, ex. "Capítulo I — onde tudo começa" | Substitui os rótulos em mono |
| `DropCap` | Letra capitular em `ink` no primeiro parágrafo | Wrapper usando `::first-letter` |
| `Footnote` | Metadado com número sobrescrito, ex. "¹ lendo agora · 48 membros" | |
| `ReadingProgress` | Linha fina de progresso com o fitilho `margin` na posição atual e "p. X / p. Y" | Acessível: `role="progressbar"` com `aria-valuenow`/`aria-valuemax` |
| `SpoilerVeil` | Bloco tracejado em tinta com hachura, ícone de pena e "Página N em diante" | **Só recebe o marcador (página ou capítulo) e a ação de revelar, nunca o conteúdo** |
| `MarginRule` | A linha vermelha vertical do layout | Desktop: a 64px da borda do conteúdo. Mobile (<640px): a 12px, com o padding ajustado |
| `Button` | Refeito. `primary` = `ink-strong` sobre papel; `ink` = tinta azul; `outline` = borda `rule`; `ghost`; `danger` = `margin` | Cantos quase retos (3px), sem sombra. Foco em anel `ink` |
| `Input` | Campo como linha de escrita: fundo `paper-raised`, borda inferior mais marcada | Foco com a borda inferior em `ink` |
| `Badge` | Etiqueta tipo carimbo: borda fina, texto pequeno, cantos de 2px | Variantes: `default`, `ink`, `margin`, `highlight` |
| `BrandMark` | Mantido, só troca as cores | |
| `BookCover`, `Avatar` | Ajustar só as cores aos tokens novos | |

### 4.6 Página de referência do kit

Rota `src/app/dev/kit/page.tsx` (não usar pasta com `_`, que o App Router ignora). Chama `notFound()` quando `NODE_ENV === "production"`. Mostra cada componente em todas as variantes, a paleta com o contraste de cada par texto/fundo e uma amostra "vitrine" e outra "app" lado a lado. **Ponto de aprovação do dono antes da fase B.**

### 4.7 Telas migradas na fase B

Layouts: raiz, `(public)`, `(app)` e `(auth)`. `Navbar`, `Footer`, `AuthModal`, `GoogleSignInButton`, `NavbarAuthButtons`, `EditProfileDrawer`. Páginas:
- **Home (vitrine):** hero com `ChapterLabel`, título com `Highlight`, capitular no texto de apresentação, até 2 `MarginNote`, cards de clube como `PageCard` com orelha e `Footnote`, e um exemplo de `SpoilerVeil` e `ReadingProgress` na seção que explica o produto.
- **Perfil `/u/[username]` (vitrine):** estante e progresso com `ReadingProgress`; resenhas como `PageCard`.
- **App (papel limpo):** entrar, cadastro, onboarding, configurações, 404 e erro.

## 5. O que fica com quem implementar

- Valores finos de espaçamento, raios, ângulos de rotação e duração das animações (referência: o mockup da Direção A).
- Ajustar os tons da paleta se algum par falhar AA, mantendo o caráter: papel creme, tinta azul, margem vermelha.
- Textos das `MarginNote` e dos `ChapterLabel` da home, curtos e no tom de leitor para leitor.
- Como dividir o trabalho em commits.

## 6. Verificação

- `npm run lint`, `npm run build` e `npm test` passando.
- `/dev/kit` aprovado pelo dono antes da fase B.
- Cada tela migrada conferida no navegador (desktop e mobile, com e sem `prefers-reduced-motion`).
- Busca no código sem resultados para os tokens antigos, `#hex` fora do `globals.css` e `font-mono`.

## 7. Decisões do Claude (para o dono revisar)

- A paleta exata, a remoção da Geist Mono e a entrada da Caveat.
- O sucesso deixa de ser verde e passa a usar a tinta azul, para manter a paleta enxuta.
- A linha de margem também aparece no app, em versão "papel limpo".
- Máximo de 2 `MarginNote` por tela.
- A rota `/dev/kit` só existe em desenvolvimento.
- Marca-texto animado com CSS de rolagem, sem JS.

## 8. Observação de time

O visual atual foi entregue hoje (commit `fbe624e`, "redesign editorial completo") por outro membro do time. Vale alinhar com essa pessoa antes de abrir o PR.
