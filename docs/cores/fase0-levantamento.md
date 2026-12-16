# Sistema de cores: Fase 0, levantamento

Levantamento feito no commit `3d89217` (igual ao `main` e ao que está em produção em 16/12/2026). Nenhum arquivo do site foi alterado nesta fase.

Arquivos deste levantamento:

- `docs/cores/fase0-levantamento.md` (este): resumo, componentes, cores por página, degradês e perguntas.
- `docs/cores/fase0-inventario-completo.md`: todas as declarações com cor, linha a linha, com seletor, propriedade, valor e função.

## 1. Resumo

| Medida | Valor |
|---|---|
| Cores distintas nas páginas do escopo | 280 |
| Fora da paleta (nem marca, nem marca com transparência) | 193 |
| Declarações com degradê | 74 |
| Páginas com roxo | escapadas (feriados, `#7B3FA0`/`#9C5FC4`), roteiro-viagem (tag "compras", `#7E57C2`) |
| Vermelho fora de mensagem de erro | destinos-baratos e escapadas (preço subiu, `#F44336`); vai-e-vem (selo "caro" e semana cara, `#E74C3C`); comparar-voos (conexão com pernoite); voos (2+ paradas e hover de "limpar", `#DC2626`); todos-destinos (hover de "limpar filtros"); roteiro-viagem (tags "aventura" e "romântico", remover destino, contador no limite); termos (caixa "importante", `#D32F2F`). Vermelho legítimo de erro: `.sf-ac-error` no voos e mensagem de erro do modal de login |
| Rosa | promo do Vai e Vem (`vai-e-vem-promo.js`, `#DB2777` → `#F472B6`, botão em degradê) em comparar-voos e voos-baratos |

Cores distintas por página (página / total / fora da paleta): home 12/0 · descobrir-destinos 84/59 · todos-destinos 46/28 · comparar-voos 60/31 · voos-baratos 45/26 · voos 44/27 · vai-e-vem 28/17 · escapadas 16/8 (+ as de destinos-baratos, porque usa `discovery.css`) · destinos-baratos 56/40 · roteiro-viagem 58/36 · quemsomos 22/5 · perguntasfrequentes 26/6 · termos 23/14 · privacidade 18/9 · cookies 32/22 · componentes JS compartilhados 46/33 · header + base 11/0.

A home e o header já seguem só a paleta. O problema se concentra nas ferramentas (cada CSS tem sua própria lista de variáveis, com nomes e valores diferentes: `--orange-primary`, `--orange`, `--orange-dark` `#D66A1A`, `--orange-dk` `#D06A1D`, `#D16A1A`, `#D2691C` para o mesmo papel de hover) e nas páginas institucionais (CSS embutido no HTML, degradê laranja-azul).

Detalhe que afeta a Fase 1: `--gray-medium` vale `#666` em `discovery.css`/`todos-destinos.css`/`comparar-voos.css` e `#E0E0E0` em `roteiro-viagem.css`. Mesmo nome, cor oposta.

### Onde os CSS são carregados

| Página | CSS próprio | Observação |
|---|---|---|
| home `/` | `home-page.css` | SSR em `api/home-page.js`; o CSS é **embutido** num `<style>` no HTML, não vem por `<link>` |
| destinos-baratos e `/destinos-baratos/:cidade` | `discovery.css` | SSR em `api/destinos-baratos-page.js` |
| escapadas e `/escapadas/:cidade` | `discovery.css` + `escapadas.css` | SSR em `api/escapadas-page.js` |
| descobrir-destinos | `descobrir-destinos.css` + `<style>` no HTML | resultados renderizados por `descobrir-destinos.js` na mesma página |
| todos-destinos | `todos-destinos.css` | resultados na mesma página |
| comparar-voos | `comparar-voos.css` | resultados (matriz de preços) na mesma página; `comparar-voos.js` tem estilos inline com cor |
| voos-baratos | `voos-baratos.css` | resultados (gráfico, top 5) na mesma página |
| vai-e-vem | `voos-baratos.css` + `vai-e-vem.css` | herda variáveis do voos-baratos |
| voos | `voos.css` | resultados na mesma página |
| roteiro-viagem | `roteiro-viagem.css` | roteiro gerado na mesma página |
| quemsomos, perguntasfrequentes, termos, privacidade, cookies | todo o CSS dentro de `<style>` no próprio HTML | |
| todas | `benetrip-base.css` + CSS do header injetado por `benetrip-header.js` | |

As telas de resultado de cada ferramenta usam o CSS da própria página (não há arquivo separado), por isso aparecem dentro da tabela de cada página na seção 4.

## 2. Texto desbotado do Quem Somos e do FAQ

É animação, não a cor. As cores reais passam no contraste: texto `#21272A` (15,1:1), respostas do FAQ `#555` (7,5:1), parágrafo de abertura do FAQ `#666` sobre o degradê claro (cerca de 5,3:1).

O que causa o desbotado: um script no fim do HTML põe `opacity: 0` e `translateY(30px)` em cada seção (`.section` no Quem Somos, `.faq-category` no FAQ) e só volta para `opacity: 1` quando o IntersectionObserver vê 10% da seção acima de uma margem de 50px do rodapé da tela, com transição de 0,8s. Além disso, o CSS tem `animation: fadeInUp` nas mesmas seções. Conferido no navegador em 375px: depois de carregar, a primeira seção está com opacidade 1 e todas as seguintes com opacidade 0 até a rolagem chegar nelas; durante a rolagem o texto passa quase um segundo semitransparente.

O mesmo padrão existe em termos, privacidade e cookies (0,6s).

Não alterei nada, porque a Fase 0 pede para não mexer. A correção (tirar o `opacity: 0` inicial do script e a `animation: fadeInUp` das seções, deixando o conteúdo visível desde o início) entra na Fase 2 nas cinco páginas institucionais, a menos que você prefira antecipar.

## 3. Componentes: como cada página faz hoje

Contrastes calculados contra o fundo real do componente.

### 3.1 Botão primário

| Página | Botão | Fundo | Texto | Contraste | Raio | Hover |
|---|---|---|---|---|---|---|
| home | "Ver destinos baratos" `.home-cta-primario` | `#21272A` | branco | 15,1:1 | 999px (pílula), min-height 48px | `rgba(33,39,42,.88)` |
| descobrir-destinos | "Descobrir Destinos Perfeitos" `.btn-submit` | `#E87722` | branco | **2,96:1** | 20px | `#D66A1A` |
| todos-destinos | "Buscar Todos os Destinos" `.btn-submit` | `#E87722` | branco | **2,96:1** | 16px | `#D66A1A`; desabilitado `#CCC` |
| comparar-voos | "Comparar Voos" `.btn-submit` | `#E87722` | branco | **2,96:1** | 16px | `#D66A1A` + sombra laranja |
| voos-baratos | "Encontrar Período Mais Barato" `.btn-submit` | **degradê** `#E87722`→`#D66A1A` | branco | **2,96:1** | 12px | |
| vai-e-vem | "Farejar Minha Rota" `.btn-submit` (CSS do voos-baratos) | **degradê** `#E87722`→`#D66A1A` | branco | **2,96:1** | 12px | sticky no mobile com sombra laranja |
| voos | "Buscar passagens" `.sf-btn-search`; `.btn-primary` | `#E87722` | branco | **2,96:1** | 30px | `#D06A1D` |
| roteiro-viagem | "Gerar Meu Roteiro Personalizado" `.btn-submit` | **`#00A3E0` (azul)** | branco | **2,87:1** | 20px | `#0090C7` |
| termos, cookies | `.btn-primary` no rodapé | `#E87722` | branco | **2,96:1** | 8px | `#D16A1A` |
| comparar-voos (resultado) | card de destaque montado em `comparar-voos.js:928` | degradê `#E87722`→`#D66A1A` | branco | 2,96:1 | 16px | |
| promo Vai e Vem (comparar-voos, voos-baratos) | `.vev-promo-cta` | degradê rosa `#DB2777`→`#F472B6` | branco | 4,6:1 no início, menos no fim | 50px | |

### 3.2 Botão secundário

| Página | Botão | Hoje |
|---|---|---|
| home | "Descobrir meu destino" `.home-cta-secundario` | fundo branco, contorno 2px `#E87722` (box-shadow inset), texto `#21272A`; hover contorno `#21272A` |
| voos | "Editar busca" `.btn-outline`, `.fp-footer button` | fundo branco, borda 2px `#E87722`, **texto `#E87722` (2,96:1)** |
| termos, cookies | `.btn-secondary` | fundo transparente, borda 2px `#00A3E0`, **texto `#00A3E0` (2,87:1)**; hover azul sólido com branco |
| quemsomos, FAQ | "Voltar ao site principal" `.footer-button` | branco translúcido sobre a barra em degradê laranja-azul |

### 3.3 Estado selecionado

| Página | Elemento | Hoje |
|---|---|---|
| descobrir-destinos | opções do questionário `.btn-option.active` (inclui "com quem vai viajar") | laranja sólido `#E87722` + texto branco (2,96:1) |
| descobrir-destinos, todos-destinos, comparar-voos, voos | dia no calendário `.flatpickr-day.selected` | laranja sólido + branco |
| roteiro-viagem | `.btn-option.active` e calendário | **azul sólido** `#00A3E0` + branco (2,87:1) |
| todos-destinos | `.btn-option.active`, `.chip.active` (definido duas vezes, linhas 287 e 864) | laranja sólido + branco |
| comparar-voos | moeda `.currency-chip.active`, ordenação `.sort-chip.active`, filtros `.filter-check-item.checked` | **azul sólido** + branco |
| comparar-voos | horário `.time-block.checked` | fundo `#FFF3E8` + borda laranja |
| comparar-voos | célula da matriz `.matrix-cell.selected` | só borda `#21272A` |
| voos-baratos | moeda `.currency-chip.active` | azul sólido + branco |
| voos-baratos | filtro `.voo-filtro-chip.active` | laranja sólido + branco |
| vai-e-vem | dias da semana `.dia-chip.active` | laranja sólido + branco |
| vai-e-vem | meses `.mes-chip.active` | **azul sólido** + branco |
| voos | aba de ordenação `.sort-tab.active` | fundo `#FFF3E8`, borda inferior 3px laranja, texto laranja (2,96:1) |
| destinos-baratos | cidade de origem `.origin-chip.active`, sugestão `.city-suggestion-item.active` | laranja sólido + branco |
| destinos-baratos | filtros `.filter-chip.active` | azul sólido; filtro de preço **verde sólido** `#4CAF50`; filtro de escopo laranja sólido |
| escapadas | janela `.janela-chip.active` | fundo `#FFF4EB` + borda laranja (o mais próximo do padrão pedido) |
| escapadas | feriado ativo `.janela-chip-feriado.active`, `.feriado-item-ativo` | **roxo**: fundo `#F7F0FB` + borda `#7B3FA0` |
| home | item do autocomplete `[aria-selected="true"]` | fundo `rgba(33,39,42,.04)` |
| header | item de menu `.bh-nav-item.active` | borda laranja |
| modal de login | `.benetrip-option-btn.selected` | fundo `rgba(232,119,34,.1)` |

### 3.4 Preço

| Página | Seletor | Cor hoje |
|---|---|---|
| home | `.hc-preco` e preço do balão | `#21272A` (já no padrão) |
| descobrir-destinos | `.destino-card .preco` | **`#E87722`** (2,96:1); `.custo-valor` **`#00A3E0`** |
| todos-destinos | `.destino-preco` | `#21272A`; dentro do orçamento **verde `#4CAF50`** (2,78:1) |
| comparar-voos | `.flight-price` | `#21272A`; melhor voo **verde `#27AE60`** |
| comparar-voos | células da matriz | verde (barata), azul (média), laranja (cara) |
| voos-baratos | `.top-price`, `.chart-bar-price` | `#21272A`; 1º lugar **verde `#27AE60`** |
| vai-e-vem | `.escolha-preco` | **verde `#27AE60`** |
| voos | `.fc-price` | `#1A1D21` (fora da paleta, quase igual) |
| destinos-baratos | `.dest-price`, `.queda-precos strong` | **`#E87722`** |
| escapadas | `.janela-chip-preco` | **`#E87722`**; em feriado **roxo** |

### 3.5 Variação de preço e selos de queda

| Página | Elemento | Hoje |
|---|---|---|
| home | selo de queda na foto `.hc-queda` | fundo `#21272A` + branco, seta ↓ |
| destinos-baratos, escapadas | `.dest-price-variation.down` / `.stat-variation.down` | verde `#4CAF50` (2,78:1) |
| destinos-baratos, escapadas | `.dest-price-variation.up` / `.stat-variation.up` | **vermelho `#F44336`** (3,68:1) |
| destinos-baratos, escapadas | selo na foto `.dest-badge-drop`, `.queda-badge` | fundo `#4CAF50` + branco (2,78:1) |
| destinos-baratos, escapadas | card "Maior queda" `.stat-card-drop` | fundo verde `#F4FBF4`, borda `#C8E6C9`, valor `#4CAF50` |
| destinos-baratos | cards da seção de quedas `.queda-card` | borda `#C8E6C9` |
| descobrir-destinos | `.destino-economia` | fundo `#EDF9F0`, borda `#C6EBD1`, texto `#1B6B3A` |
| voos | animação `priceFlash` | `#2E7D32` |

### 3.6 Links e textos em azul

| Página | Elemento | Hoje |
|---|---|---|
| roteiro-viagem | "Adicionar outro destino" `.btn-adicionar-destino` | texto `#00A3E0` (2,87:1), borda tracejada `#00A3E0` |
| roteiro-viagem | número do dia `.dia-numero`, botões +/− `.btn-number` | texto azul / fundo azul com branco |
| perguntasfrequentes | título de categoria `.category-title` | `#00A3E0` sobre fundo azul claro |
| perguntasfrequentes | links nas respostas `.faq-answer a` | **`#E87722`** (2,96:1) |
| quemsomos | `.what-we-do h3` | `#00A3E0` |
| destinos-baratos (página de erro SSR) | "Ver destinos baratos" inline em `api/destinos-baratos-page.js:116` | `#E87722` |

### 3.7 Textos e títulos em laranja

| Página | Elemento | Hoje |
|---|---|---|
| voos-baratos | "7 dias" `.duration-display` | `#E87722` (2,96:1) |
| perguntasfrequentes | "Como podemos ajudar você?" `.intro-section h2` | `#E87722` |
| quemsomos | `.intro-section h2` ("Quem e o que somos nós"), `.tripinha-section h3` | `#E87722` |
| comparar-voos | selo "até 4 datas" `.badge-limit` | texto `#E87722` sobre `rgba(232,119,34,.12)` |
| todos-destinos | selo "até 3 datas" `.badge-info` | texto `#E87722` sobre `rgba(232,119,34,.12)` |
| voos | aba ativa, `.nav-link.active` | `#E87722` |
| destinos-baratos | `.badge-live` | `#E87722` sobre `#FFF3E0` |

### 3.8 Degradês laranja-azul e barra "Voltar ao site principal"

| Página | Onde |
|---|---|
| quemsomos | `.header` (linha 56; regra sem uso, nenhum elemento tem essa classe), `.tripinha-section::before` (305), rodapé fixo "Voltar ao site principal" (421), aviso do easter egg montado no script (706) |
| perguntasfrequentes | `.header` (53, sem uso), caixa de contato `.contact-section` (287), rodapé fixo "Voltar ao site principal" (395) |
| termos, privacidade, cookies | `.header` (52, sem uso) e caixa de contato `.contact-section` (205 / 196 / 318) |
| destinos-baratos, escapadas | botão flutuante de compartilhar `.share-fab-discovery` (laranja→azul, ícone branco) |
| quemsomos, perguntasfrequentes | `.intro-section` com degradê laranja-azul a 8% |
| descobrir-destinos (preferências) | caixa de `benetrip-preferences-integration.js` com degradê a 8% |

Lista completa de degradês na seção 5.

### 3.9 Fundos

| Elemento | Hoje |
|---|---|
| Fundo da página | home `#FFFFFF`; voos `#F9FAFB`; todas as outras `#F5F5F5` |
| "Atualizado hoje" (destinos-baratos, escapadas) | pílula `.badge-auto`: fundo `#E8F5E9`, texto `#4CAF50` (2,5:1) |
| Data de atualização no voos | `.results-last-update` `#8A8A8A` (3,4:1) |
| Caixa de dica do Vai e Vem ("Cada ida combina...") | `.dias-hint`: fundo `#E6F7FF`, texto `#666` |
| Balão da Tripinha | home: branco com borda laranja; destinos-baratos e escapadas: degradê `#FFF8F0`→`#FFF3E8`; todos-destinos: degradê `#FFF8F3`→`#FFF3E0`; comparar-voos e voos-baratos: `#FFF3E8`; vai-e-vem: branco; roteiro-viagem: azul a 6% |

### 3.10 Feriados no Escapadas (roxo)

`escapadas.css`: `.janela-chip-feriado` (rótulo e preço `#7B3FA0`), `.janela-chip-feriado.active` (fundo `#F7F0FB`, borda `#7B3FA0`), `.feriado-bar` (degradê `#7B3FA0`→`#9C5FC4` com texto branco), `.feriado-bar-link`, `.feriado-item-ativo` (borda esquerda roxa), `.feriado-item-link` (fundo `#F7F0FB`, borda e texto roxos; hover roxo sólido).

### 3.11 Rodapé

| Página | Hoje |
|---|---|
| home | `.home-rodape`: fundo `#21272A`, texto e links brancos, linha `rgba(255,255,255,.2)` |
| descobrir, todos, voos-baratos, vai-e-vem, roteiro | `.footer`: fundo branco, borda `#E0E0E0`, texto `#666` |
| comparar-voos | `.footer`: sem fundo, texto `#666` |
| voos | `.footer`: fundo branco, texto `#9CA3AF` (2,5:1) |
| destinos-baratos, escapadas | `.discovery-footer`: sem fundo, texto `#666` |
| quemsomos, perguntasfrequentes | barra fixa em degradê laranja-azul com "Voltar ao site principal" |
| termos, privacidade, cookies | `.footer` fixo branco com botões `.btn-primary`/`.btn-secondary` |

### 3.12 Foco de teclado

Não há regra única. Home: contorno 3px `#00A3E0`. Destinos-baratos e escapadas: contorno 3px `#E87722` (regra global em `discovery.css:1433`). Vai-e-vem: contorno 3px `#D66A1A` só nos chips. Comparar-voos e todos-destinos: contorno laranja só em um ou dois elementos. Header: só troca a cor da borda. Formulários em geral: só a cor da borda muda para laranja ou azul. Institucionais: nenhum foco definido além do padrão do navegador.


## 4. Cores por página

Cores resolvidas: quando o CSS usa `var(--x)`, a tabela mostra o hex da variável. A coluna "Texto sobre branco" só aparece quando a cor é usada como cor de texto, e calcula o contraste contra #FFFFFF (o fundo real pode ser outro; ⚠ = abaixo de 4,5:1). Funções vêm do seletor e da propriedade (ex.: `fundo · botão, hover`). A lista linha a linha está em `fase0-inventario-completo.md`.

### Compartilhado por todas as páginas (header injetado + benetrip-base.css)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#21272a` | marca (cinza escuro) | 20 | texto · header/topo, título (4); texto (4); texto · header/topo (3); variável; texto · botão, header/topo | 15.13:1 | `css/benetrip-base.css:31` body .hero-section, body .discovery-hero, body .profile-hero<br>`css/benetrip-base.css:69` body .hero-section h1, body .discovery-hero h1, body .bt-top<br>`css/benetrip-base.css:83` body .hero-section p, body .discovery-hero p, body .discover |
| `#ffffff` | marca (branco) | 12 | fundo · header/topo (3); fundo · header/topo, Tripinha; variável; fundo · botão, header/topo; fundo · botão |  | `css/benetrip-base.css:30` body .hero-section, body .discovery-hero, body .profile-hero<br>`css/benetrip-base.css:100` body .hero-avatar, body .bt-topo-tripinha<br>`js/benetrip-header.js:251` :root |
| `#e87722` | marca (laranja) | 12 | borda · header/topo (2); borda · header/topo, Tripinha; variável; borda · header/topo, hover, foco; borda · selecionado, header/topo | 2.96:1 ⚠ | `css/benetrip-base.css:32` body .hero-section, body .discovery-hero, body .profile-hero<br>`css/benetrip-base.css:99` body .hero-avatar, body .bt-topo-tripinha<br>`js/benetrip-header.js:249` :root |
| `#00a3e0` | marca (azul) | 1 | variável |  | `js/benetrip-header.js:250` :root |
| `rgba(33,39,42,0.10)` | cinza escuro com transparência | 6 | borda · header/topo (2); variável; borda · botão, header/topo; borda · formulário; fundo · formulário |  | `js/benetrip-header.js:253` :root<br>`js/benetrip-header.js:304` .bh-nav-group<br>`js/benetrip-header.js:341` .bh-header |
| `rgba(33,39,42,0.05)` | cinza escuro com transparência | 5 | variável; fundo · header/topo, hover, foco; fundo · botão, hover, foco; fundo · formulário; fundo · botão, formulário, hover |  | `js/benetrip-header.js:254` :root<br>`js/benetrip-header.js:329` .bh-nav-item:hover, .bh-nav-item:focus-visible<br>`js/benetrip-header.js:432` .bh-login-btn:hover, .bh-login-btn:focus-visible |
| `rgba(33,39,42,0.72)` | cinza escuro com transparência | 4 | variável; texto · header/topo; texto · formulário; texto · selo/chip |  | `js/benetrip-header.js:255` :root<br>`js/benetrip-header.js:302` .bh-sidenav-sub<br>`js/benetrip-header.js:522` .bh-dropdown-email |
| `rgba(33,39,42,0.12)` | cinza escuro com transparência | 2 | borda · header/topo; sombra · header/topo |  | `css/benetrip-base.css:33` body .hero-section, body .discovery-hero, body .profile-hero<br>`js/benetrip-header.js:279` .bh-sidenav |
| `rgba(33,39,42,0.45)` | cinza escuro com transparência | 1 | fundo |  | `js/benetrip-header.js:263` .bh-overlay |
| `rgba(33,39,42,0.08)` | cinza escuro com transparência | 1 | sombra · header/topo |  | `js/benetrip-header.js:344` .bh-header.bh-scrolled |
| `rgba(33,39,42,0.2)` | cinza escuro com transparência | 1 | sombra · formulário |  | `js/benetrip-header.js:486` .bh-dropdown |

### home (/)

Arquivos: `api/home-page.js`, `public/assets/css/home-page.css`, `public/assets/js/home-page.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#21272a` | marca (cinza escuro) | 17 | texto · link (3); texto · formulário (2); texto · card (2); variável; texto | 15.13:1 | `css/home-page.css:22` :root<br>`css/home-page.css:34` body<br>`css/home-page.css:51` .home-topo |
| `#ffffff` | marca (branco) | 16 | fundo · card (3); fundo (2); fundo · Tripinha (2); variável; fundo · header/topo |  | `css/home-page.css:21` :root<br>`css/home-page.css:35` body<br>`css/home-page.css:50` .home-topo |
| `#e87722` | marca (laranja) | 15 | borda · Tripinha (4); texto; variável; borda · header/topo; text-decoration-color · título | 2.96:1 ⚠ | `api/home-page.js:166` function renderPage(<br>`css/home-page.css:19` :root<br>`css/home-page.css:52` .home-topo |
| `#00a3e0` | marca (azul) | 6 | variável; contorno/foco · botão, link, formulário, foco; text-decoration-color · botão, Tripinha, hover; contorno/foco · formulário, foco; text-decoration-color · link, hover |  | `css/home-page.css:20` :root<br>`css/home-page.css:42` a:focus-visible, button:focus-visible, input:focus-visible<br>`css/home-page.css:155` .home-balao:hover .home-balao-cta |
| `rgba(33,39,42,0.78)` | cinza escuro com transparência | 10 | texto (5); variável; texto · formulário; texto · preço; texto · dica/info |  | `css/home-page.css:23` :root<br>`css/home-page.css:198` .home-origem-campo input::placeholder<br>`css/home-page.css:233` .home-origem-lista small |
| `rgba(33,39,42,0.12)` | cinza escuro com transparência | 6 | borda · card (3); variável; borda · header/topo; sombra · card, hover |  | `css/home-page.css:24` :root<br>`css/home-page.css:53` .home-topo<br>`css/home-page.css:339` .hc-card |
| `rgba(33,39,42,0.04)` | cinza escuro com transparência | 5 | fundo (2); variável; fundo · Tripinha; fundo · selecionado, link, formulário, hover |  | `css/home-page.css:25` :root<br>`css/home-page.css:134` .home-balao-foto<br>`css/home-page.css:231` .home-origem-lista li a[aria-selected="true"], .home-origem- |
| `rgba(33,39,42,0.22)` | cinza escuro com transparência | 1 | borda · formulário |  | `css/home-page.css:182` .home-origem-campo |
| `rgba(33,39,42,0.2)` | cinza escuro com transparência | 1 | sombra |  | `css/home-page.css:213` .home-origem-lista |
| `rgba(33,39,42,0.88)` | cinza escuro com transparência | 1 | fundo · botão, hover |  | `css/home-page.css:261` .home-cta-primario:hover |
| `rgba(33,39,42,0.1)` | cinza escuro com transparência | 1 | sombra · card, hover |  | `css/home-page.css:444` .hf-card:hover |
| `rgba(255,255,255,0.2)` | branco com transparência | 1 | borda · rodapé |  | `css/home-page.css:543` .home-rodape-base |

### descobrir-destinos

Arquivos: `public/descobrir-destinos.html`, `public/assets/css/descobrir-destinos.css`, `public/assets/js/descobrir-destinos.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 48 | fundo (5); borda · foco (4); fundo · botão (4); texto (3); borda · formulário (2) | 2.96:1 ⚠ | `descobrir-destinos.html:9` <meta name="theme-color" content="#E87722"><br>`descobrir-destinos.html:57` .btn-voltar-topo<br>`descobrir-destinos.html:58` .btn-voltar-topo |
| `#ffffff` | marca (branco) | 32 | fundo (4); texto · botão (4); texto (3); texto · card (3); fundo · header/topo (2) |  | `descobrir-destinos.html:56` .btn-voltar-topo<br>`descobrir-destinos.html:69` .btn-voltar-topo:hover<br>`css/descobrir-destinos.css:14` :root |
| `#21272a` | marca (cinza escuro) | 19 | texto (6); texto · título (3); texto · selo/chip (2); texto · card (2); variável | 15.13:1 | `css/descobrir-destinos.css:12` :root<br>`css/descobrir-destinos.css:32` body<br>`css/descobrir-destinos.css:92` .form-group label |
| `#00a3e0` | marca (azul) | 6 | variável; fundo; fundo · card; borda · dica/info; texto · preço, card | 2.87:1 ⚠ | `css/descobrir-destinos.css:11` :root<br>`css/descobrir-destinos.css:617` .progress-fill<br>`css/descobrir-destinos.css:774` .surpresa-card |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 4 | sombra (2); sombra · botão, hover; filter · header/topo |  | `css/descobrir-destinos.css:503` #distancia::-webkit-slider-thumb<br>`css/descobrir-destinos.css:518` #distancia::-moz-range-thumb<br>`css/descobrir-destinos.css:710` .btn-ver-voos:hover |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 3 | sombra; fundo · botão, selecionado, formulário; sombra · botão |  | `css/descobrir-destinos.css:19` :root<br>`css/descobrir-destinos.css:260` .multi-select .btn-option.active::after<br>`css/descobrir-destinos.css:705` .btn-ver-voos |
| `rgba(255,255,255,0.9)` | branco com transparência | 3 | texto; texto · header/topo; texto · card |  | `css/descobrir-destinos.css:1164` .fonte-media<br>`css/descobrir-destinos.css:1351` .hero-section p<br>`css/descobrir-destinos.css:1638` .top-destino .airport-disclosure, .surpresa-card .airport-di |
| `rgba(255,255,255,0.16)` | branco com transparência | 3 | fundo (2); fundo · card |  | `css/descobrir-destinos.css:1582` .top-destino .destino-epoca, .surpresa-card .destino-epoca, <br>`css/descobrir-destinos.css:1740` .destino-outro-pais<br>`css/descobrir-destinos.css:1759` .destino-economia |
| `rgba(232,119,34,0.1)` | laranja com transparência | 2 | fundo · formulário; borda · formulário |  | `css/descobrir-destinos.css:438` .flatpickr-day.inRange<br>`css/descobrir-destinos.css:439` .flatpickr-day.inRange |
| `rgba(255,255,255,0.3)` | branco com transparência | 2 | fundo · selo/chip; fundo · selo/chip, card |  | `css/descobrir-destinos.css:667` .top-destino .badge<br>`css/descobrir-destinos.css:784` .surpresa-card .badge |
| `rgba(255,255,255,0.08)` | branco com transparência | 2 | fundo · dica/info; fundo · header/topo |  | `css/descobrir-destinos.css:1084` .destino-dica<br>`css/descobrir-destinos.css:1325` .hero-section::before |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/descobrir-destinos.css:18` :root |
| `rgba(255,255,255,0.85)` | branco com transparência | 1 | texto · botão, selecionado |  | `css/descobrir-destinos.css:234` .btn-option.active small |
| `rgba(255,255,255,0.92)` | branco com transparência | 1 | texto |  | `css/descobrir-destinos.css:1062` .destino-comentario |
| `rgba(255,255,255,0.12)` | branco com transparência | 1 | fundo |  | `css/descobrir-destinos.css:1065` .destino-comentario |
| `rgba(255,255,255,0.4)` | branco com transparência | 1 | borda |  | `css/descobrir-destinos.css:1067` .destino-comentario |
| `rgba(255,255,255,0.88)` | branco com transparência | 1 | texto · dica/info |  | `css/descobrir-destinos.css:1081` .destino-dica |
| `rgba(255,255,255,0.15)` | branco com transparência | 1 | fundo |  | `css/descobrir-destinos.css:1110` .custo-estimado |
| `rgba(255,255,255,0.2)` | branco com transparência | 1 | fundo |  | `css/descobrir-destinos.css:1163` .fonte-media |
| `rgba(0,163,224,0.08)` | azul com transparência | 1 | fundo |  | `css/descobrir-destinos.css:1401` .destino-epoca |
| `rgba(232,119,34,0.09)` | laranja com transparência | 1 | fundo |  | `css/descobrir-destinos.css:1405` .destino-ponto-negativo |
| `rgba(232,119,34,0.12)` | laranja com transparência | 1 | fundo |  | `css/descobrir-destinos.css:1431` .acima-diferenca |
| `rgba(255,255,255,0.55)` | branco com transparência | 1 | borda · card |  | `css/descobrir-destinos.css:1595` .top-destino .destino-epoca-conflito, .surpresa-card .destin |
| `rgba(0,0,0,0.18)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/descobrir-destinos.css:1665` .destino-imagem-top, .destino-imagem-surpresa |
| `rgba(0,0,0,0.55)` | preto com transparência (sombra/overlay) | 1 | fundo |  | `css/descobrir-destinos.css:1702` .destino-imagem-legenda |
| `#666666` | fora da paleta | 14 | texto (4); texto · card (3); texto · dica/info; texto · selo/chip; texto · header/topo | 5.74:1 | `css/descobrir-destinos.css:98` .hint<br>`css/descobrir-destinos.css:175` .item-country<br>`css/descobrir-destinos.css:525` .slider-labels |
| `#e0e0e0` | fora da paleta | 9 | borda (5); fundo (2); borda · botão; borda · rodapé |  | `descobrir-destinos.html:84` #observacoes<br>`css/descobrir-destinos.css:112` #origem<br>`css/descobrir-destinos.css:193` .btn-option |
| `#f5f5f5` | fora da paleta | 8 | fundo (5); variável; fundo · formulário; fundo · card |  | `css/descobrir-destinos.css:13` :root<br>`css/descobrir-destinos.css:31` body<br>`css/descobrir-destinos.css:277` .number-input |
| `degradê` | degradê (ver seção 5) | 5 | fundo (3); fundo · card; fundo · header/topo |  | `css/descobrir-destinos.css:617` .progress-fill<br>`css/descobrir-destinos.css:657` .top-destino<br>`css/descobrir-destinos.css:774` .surpresa-card |
| `#999999` | fora da paleta | 4 | texto; texto · selo/chip, Tripinha, dica/info; texto · selo/chip; texto · título | 2.85:1 ⚠ | `descobrir-destinos.html:105` .observacoes-counter<br>`descobrir-destinos.html:350` <label for="observacoes">Quer dar uma dica extra pra Tripinh<br>`css/descobrir-destinos.css:1015` .criterio-label |
| `#d66a1a` | fora da paleta | 3 | fundo · botão, hover (3) |  | `css/descobrir-destinos.css:299` .btn-number:hover<br>`css/descobrir-destinos.css:383` .btn-number-sm:hover<br>`css/descobrir-destinos.css:562` .btn-submit:hover |
| `#888888` | fora da paleta | 3 | texto · selo/chip; texto · card; texto · selo/chip, preço, card | 3.54:1 ⚠ | `css/descobrir-destinos.css:356` .familia-label small<br>`css/descobrir-destinos.css:1144` .destino-card .custo-detalhe<br>`css/descobrir-destinos.css:1186` .destino-card .preco-label |
| `#7a3c0d` | fora da paleta | 3 | texto; texto · erro/aviso, título; texto · card, compartilhar | 8.47:1 | `css/descobrir-destinos.css:1406` .destino-ponto-negativo<br>`css/descobrir-destinos.css:1448` .erro-busca-titulo<br>`css/descobrir-destinos.css:1633` .destino-card .airport-disclosure .ad-compartilhado, .destin |
| `#fff8f3` | fora da paleta | 2 | fundo · formulário, hover; fundo · botão, hover |  | `css/descobrir-destinos.css:149` .autocomplete-item:hover<br>`css/descobrir-destinos.css:218` .btn-option:hover |
| `#fff3e0` | fora da paleta | 2 | fundo · erro/aviso; fundo |  | `css/descobrir-destinos.css:897` .banner-aviso<br>`css/descobrir-destinos.css:1292` .banner-poucos-resultados |
| `#555555` | fora da paleta | 2 | texto; texto · card, dica/info | 7.46:1 | `css/descobrir-destinos.css:928` .sem-resultados-msg<br>`css/descobrir-destinos.css:1097` .destino-card .destino-dica |
| `#444444` | fora da paleta | 2 | texto · dica/info; texto · card | 9.74:1 | `css/descobrir-destinos.css:952` .sem-resultados-dicas .dica<br>`css/descobrir-destinos.css:1071` .destino-card .destino-comentario |
| `#8a5a12` | fora da paleta | 2 | texto (2) | 5.91:1 | `css/descobrir-destinos.css:1038` .criterio-ressalva<br>`css/descobrir-destinos.css:1525` .criterio-sem-destino |
| `#fff8f0` | fora da paleta | 2 | fundo · card, dica/info; fundo · formulário |  | `css/descobrir-destinos.css:1098` .destino-card .destino-dica<br>`css/descobrir-destinos.css:1369` .autocomplete-city-group |
| `#fff8e1` | fora da paleta | 2 | fundo · variação, card; fundo |  | `css/descobrir-destinos.css:1168` .destino-card .fonte-alta<br>`css/descobrir-destinos.css:1292` .banner-poucos-resultados |
| `#7a6a5c` | fora da paleta | 2 | texto · erro/aviso, dica/info (2) | 5.19:1 | `css/descobrir-destinos.css:1459` .erro-busca-dica<br>`css/descobrir-destinos.css:1486` .aviso-escopo-dica |
| `#6b4a10` | fora da paleta | 2 | texto · erro/aviso, título; texto · botão | 8.04:1 | `css/descobrir-destinos.css:1475` .aviso-escopo-titulo<br>`css/descobrir-destinos.css:1512` .btn-buscar-assim |
| `#aaaaaa` | fora da paleta | 1 | texto | 2.32:1 ⚠ | `descobrir-destinos.html:98` #observacoes::placeholder |
| `#ff9a56` | fora da paleta | 1 | fundo |  | `css/descobrir-destinos.css:657` .top-destino |
| `#33b5e5` | fora da paleta | 1 | fundo · card |  | `css/descobrir-destinos.css:774` .surpresa-card |
| `#e8f4fd` | fora da paleta | 1 | fundo · dica/info |  | `css/descobrir-destinos.css:891` .banner-info |
| `#1a5276` | fora da paleta | 1 | texto · dica/info | 8.36:1 | `css/descobrir-destinos.css:893` .banner-info |
| `#7d4e00` | fora da paleta | 1 | texto · erro/aviso | 7.09:1 | `css/descobrir-destinos.css:899` .banner-aviso |
| `#f8f9fa` | fora da paleta | 1 | fundo · dica/info |  | `css/descobrir-destinos.css:934` .sem-resultados-dicas |
| `#eeeeee` | fora da paleta | 1 | borda · dica/info |  | `css/descobrir-destinos.css:955` .sem-resultados-dicas .dica |
| `#fff6e9` | fora da paleta | 1 | fundo |  | `css/descobrir-destinos.css:1029` .criterio-item-ressalva |
| `#f0d3a8` | fora da paleta | 1 | borda |  | `css/descobrir-destinos.css:1030` .criterio-item-ressalva |
| `#ffe8d0` | fora da paleta | 1 | borda · card, dica/info |  | `css/descobrir-destinos.css:1099` .destino-card .destino-dica |
| `#f0f7ff` | fora da paleta | 1 | fundo · card |  | `css/descobrir-destinos.css:1130` .destino-card .custo-estimado |
| `#d0e8ff` | fora da paleta | 1 | borda · card |  | `css/descobrir-destinos.css:1132` .destino-card .custo-estimado |
| `rgba(255,215,0,0.25)` | fora da paleta | 1 | fundo · variação |  | `css/descobrir-destinos.css:1158` .fonte-alta |
| `#b8860b` | fora da paleta | 1 | texto · variação, card | 3.25:1 ⚠ | `css/descobrir-destinos.css:1169` .destino-card .fonte-alta |
| `#e8f5e9` | fora da paleta | 1 | fundo · card |  | `css/descobrir-destinos.css:1173` .destino-card .fonte-media |
| `#2e7d32` | fora da paleta | 1 | texto · card | 5.13:1 | `css/descobrir-destinos.css:1174` .destino-card .fonte-media |
| `#ffb74d` | fora da paleta | 1 | borda |  | `css/descobrir-destinos.css:1293` .banner-poucos-resultados |
| `#4e342e` | fora da paleta | 1 | texto | 11.32:1 | `css/descobrir-destinos.css:1301` .banner-poucos-resultados p |
| `#f59e42` | fora da paleta | 1 | fundo · header/topo |  | `css/descobrir-destinos.css:1311` .hero-section |
| `#01475c` | fora da paleta | 1 | texto | 10.21:1 | `css/descobrir-destinos.css:1402` .destino-epoca |
| `#b3541e` | fora da paleta | 1 | texto | 5.00:1 | `css/descobrir-destinos.css:1430` .acima-diferenca |
| `#fff4ec` | fora da paleta | 1 | fundo · erro/aviso |  | `css/descobrir-destinos.css:1440` .erro-busca |
| `#5a3a22` | fora da paleta | 1 | texto · erro/aviso | 10.18:1 | `css/descobrir-destinos.css:1453` .erro-busca-msg |
| `#fff9ec` | fora da paleta | 1 | fundo · erro/aviso |  | `css/descobrir-destinos.css:1467` .aviso-escopo |
| `#e0a63c` | fora da paleta | 1 | borda · erro/aviso |  | `css/descobrir-destinos.css:1468` .aviso-escopo |
| `#5a4526` | fora da paleta | 1 | texto · erro/aviso | 9.08:1 | `css/descobrir-destinos.css:1480` .aviso-escopo-msg |
| `#c9a86a` | fora da paleta | 1 | borda · botão |  | `css/descobrir-destinos.css:1511` .btn-buscar-assim |
| `#4caf50` | fora da paleta | 1 | borda |  | `css/descobrir-destinos.css:1535` .destino-epoca-verificada |
| `#9ca3af` | fora da paleta | 1 | borda |  | `css/descobrir-destinos.css:1541` .destino-epoca-conflito, .destino-epoca-nao-verificada |
| `#fef3c7` | fora da paleta | 1 | fundo · erro/aviso |  | `css/descobrir-destinos.css:1547` .epoca-alerta |
| `#fcd34d` | fora da paleta | 1 | borda · erro/aviso |  | `css/descobrir-destinos.css:1548` .epoca-alerta |
| `#92400e` | fora da paleta | 1 | texto · erro/aviso | 7.09:1 | `css/descobrir-destinos.css:1549` .epoca-alerta |
| `#a5f3b0` | fora da paleta | 1 | borda · card |  | `css/descobrir-destinos.css:1588` .top-destino .destino-epoca-verificada, .surpresa-card .dest |
| `#6b7280` | fora da paleta hoje; vira --cor-texto-secundario / --cor-alta | 1 | texto · card | 4.83:1 | `css/descobrir-destinos.css:1624` .destino-card .airport-disclosure |
| `#4b5563` | fora da paleta | 1 | texto · card | 7.56:1 | `css/descobrir-destinos.css:1628` .destino-card .airport-disclosure .ad-trecho |
| `#e4e4e4` | fora da paleta | 1 | fundo |  | `css/descobrir-destinos.css:1657` .destino-imagem-wrapper |
| `#fff7e6` | fora da paleta | 1 | fundo · card |  | `css/descobrir-destinos.css:1744` .destino-card .destino-outro-pais |
| `#f2dca8` | fora da paleta | 1 | borda · card |  | `css/descobrir-destinos.css:1745` .destino-card .destino-outro-pais |
| `#7a5a12` | fora da paleta | 1 | texto · card | 6.37:1 | `css/descobrir-destinos.css:1746` .destino-card .destino-outro-pais |
| `#edf9f0` | fora da paleta | 1 | fundo · card |  | `css/descobrir-destinos.css:1768` .destino-card .destino-economia |
| `#c6ebd1` | fora da paleta | 1 | borda · card |  | `css/descobrir-destinos.css:1769` .destino-card .destino-economia |
| `#1b6b3a` | fora da paleta | 1 | texto · card | 6.54:1 | `css/descobrir-destinos.css:1770` .destino-card .destino-economia |

### todos-destinos

Arquivos: `public/todos-destinos.html`, `public/assets/css/todos-destinos.css`, `public/assets/js/todos-destinos.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 55 | fundo (5); fundo · botão (5); borda · botão, hover (4); texto (3); borda · foco (3) | 2.96:1 ⚠ | `todos-destinos.html:8` <meta name="theme-color" content="#E87722"><br>`css/todos-destinos.css:8` :root<br>`css/todos-destinos.css:42` .tagline |
| `#ffffff` | marca (branco) | 41 | fundo (10); texto · botão (6); fundo · header/topo (4); fundo · botão (4); texto (3) |  | `css/todos-destinos.css:15` :root<br>`css/todos-destinos.css:40` .header<br>`css/todos-destinos.css:52` .intro-card |
| `#21272a` | marca (cinza escuro) | 27 | texto (10); texto · botão (4); texto · selo/chip (3); texto · título (3); texto · header/topo, título (2) | 15.13:1 | `css/todos-destinos.css:12` :root<br>`css/todos-destinos.css:28` body<br>`css/todos-destinos.css:54` .intro-card h1 |
| `#00a3e0` | marca (azul) | 11 | texto (5); variável; borda · dica/info; fundo; texto · selo/chip, dica/info | 2.87:1 ⚠ | `css/todos-destinos.css:9` :root<br>`css/todos-destinos.css:121` .combinacoes-info<br>`css/todos-destinos.css:150` .progress-fill |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 2 | sombra (2) |  | `css/todos-destinos.css:19` :root<br>`css/todos-destinos.css:550` @media (max-width: 768px) » .filtros-painel |
| `rgba(232,119,34,0.1)` | laranja com transparência | 2 | fundo · formulário; borda · formulário |  | `css/todos-destinos.css:93` .flatpickr-day.inRange<br>`css/todos-destinos.css:93` .flatpickr-day.inRange |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/todos-destinos.css:18` :root |
| `rgba(232,119,34,.12)` | laranja com transparência | 1 | fundo · selo/chip, dica/info |  | `css/todos-destinos.css:115` .badge-info |
| `rgba(0,0,0,.5)` | preto com transparência (sombra/overlay) | 1 | fundo |  | `css/todos-destinos.css:253` .filtros-overlay |
| `rgba(0,0,0,.05)` | preto com transparência (sombra/overlay) | 1 | fundo · selo/chip |  | `css/todos-destinos.css:353` .status-badge.fora |
| `rgba(0,163,224,.1)` | azul com transparência | 1 | fundo · selo/chip, dica/info |  | `css/todos-destinos.css:359` .tipo-badge.nacional |
| `rgba(232,119,34,.1)` | laranja com transparência | 1 | fundo · selo/chip, dica/info |  | `css/todos-destinos.css:360` .tipo-badge.internacional |
| `rgba(0,163,224,.3)` | azul com transparência | 1 | sombra · botão, hover |  | `css/todos-destinos.css:398` .btn-google-flights:hover |
| `rgba(255,255,255,0.08)` | branco com transparência | 1 | fundo · header/topo |  | `css/todos-destinos.css:463` .hero-section::before |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 1 | filter · header/topo |  | `css/todos-destinos.css:476` .hero-avatar |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | texto · header/topo |  | `css/todos-destinos.css:489` .hero-section p |
| `rgba(0,0,0,0.5)` | preto com transparência (sombra/overlay) | 1 | fundo |  | `css/todos-destinos.css:640` @media (max-width: 768px) » .filtros-overlay |
| `rgba(232,119,34,0.09)` | laranja com transparência | 1 | fundo |  | `css/todos-destinos.css:1010` .destino-via-aeroporto |
| `#e0e0e0` | fora da paleta | 22 | borda (9); borda · botão (5); borda · header/topo (2); borda · selo/chip (2); borda · formulário (2) |  | `css/todos-destinos.css:69` #origem<br>`css/todos-destinos.css:84` #datas-ida-flex, #datas-volta-flex<br>`css/todos-destinos.css:101` .btn-option |
| `#666666` | fora da paleta | 19 | texto (7); texto · selo/chip (3); texto · dica/info (2); texto · botão (2); variável | 5.74:1 | `css/todos-destinos.css:13` :root<br>`css/todos-destinos.css:55` .intro-card p<br>`css/todos-destinos.css:63` .hint |
| `#f5f5f5` | fora da paleta | 8 | borda (3); fundo (2); variável; fundo · botão; scrollbar-color |  | `css/todos-destinos.css:14` :root<br>`css/todos-destinos.css:27` body<br>`css/todos-destinos.css:167` .resultados-stats |
| `#fff8f3` | fora da paleta | 6 | fundo · botão, hover (2); fundo · formulário, hover; fundo · selo/chip; fundo · Tripinha; fundo · selo/chip, hover |  | `css/todos-destinos.css:73` .autocomplete-item:hover<br>`css/todos-destinos.css:103` .btn-option:hover<br>`css/todos-destinos.css:117` .date-chip |
| `degradê` | degradê (ver seção 5) | 6 | fundo · selo/chip (2); fundo · dica/info; fundo; fundo · Tripinha; fundo · header/topo |  | `css/todos-destinos.css:117` .date-chip<br>`css/todos-destinos.css:121` .combinacoes-info<br>`css/todos-destinos.css:150` .progress-fill |
| `#4caf50` | fora da paleta | 5 | variável; texto; borda; texto · selo/chip; texto · preço | 2.78:1 ⚠ | `css/todos-destinos.css:10` :root<br>`css/todos-destinos.css:171` .stat-value.green<br>`css/todos-destinos.css:342` .destino-item.dentro-orcamento |
| `#d66a1a` | fora da paleta | 4 | fundo · botão, hover (3); texto · botão, hover | 3.54:1 ⚠ | `css/todos-destinos.css:138` .btn-submit:hover<br>`css/todos-destinos.css:330` .btn-limpar-inline:hover<br>`css/todos-destinos.css:412` .btn-limpar-filtros-mini:hover |
| `#f44336` | fora da paleta | 3 | variável; borda · botão, hover; texto · botão, hover | 3.68:1 ⚠ | `css/todos-destinos.css:11` :root<br>`css/todos-destinos.css:315` .btn-limpar-filtros:hover<br>`css/todos-destinos.css:315` .btn-limpar-filtros:hover |
| `#777777` | fora da paleta | 3 | texto (2); texto · botão | 4.48:1 ⚠ | `css/todos-destinos.css:791` .custo-hotel-detalhe<br>`css/todos-destinos.css:814` .destino-pais<br>`css/todos-destinos.css:944` .btn-limpar-filtros |
| `#fff3e0` | fora da paleta | 2 | fundo · selo/chip; fundo · Tripinha |  | `css/todos-destinos.css:117` .date-chip<br>`css/todos-destinos.css:176` .tripinha-message |
| `#e3f2fd` | fora da paleta | 2 | fundo · dica/info; fundo · selo/chip |  | `css/todos-destinos.css:121` .combinacoes-info<br>`css/todos-destinos.css:374` .best-dates-badge |
| `#f0f8ff` | fora da paleta | 2 | fundo · dica/info; fundo · selo/chip |  | `css/todos-destinos.css:121` .combinacoes-info<br>`css/todos-destinos.css:374` .best-dates-badge |
| `#cccccc` | fora da paleta | 2 | fundo · botão; texto | 1.61:1 ⚠ | `css/todos-destinos.css:140` .btn-submit:disabled<br>`css/todos-destinos.css:916` .range-separator |
| `#f0f0f0` | fora da paleta | 2 | borda (2) |  | `css/todos-destinos.css:263` .filtro-grupo<br>`css/todos-destinos.css:825` .filtro-grupo |
| `#555555` | fora da paleta | 2 | texto; texto · selo/chip | 7.46:1 | `css/todos-destinos.css:731` .rota-aeroportos<br>`css/todos-destinos.css:854` .chip |
| `#999999` | fora da paleta | 2 | texto · selo/chip, formulário; texto · dica/info | 2.85:1 ⚠ | `css/todos-destinos.css:896` .range-field label<br>`css/todos-destinos.css:923` .range-hint |
| `#6b7280` | fora da paleta hoje; vira --cor-texto-secundario / --cor-alta | 2 | texto · erro/aviso; texto · título | 4.83:1 | `css/todos-destinos.css:1054` .carregar-mais-fim, .cobertura-aviso<br>`css/todos-destinos.css:1064` .resultados-subtitulo |
| `rgba(76,175,80,.1)` | fora da paleta | 1 | fundo · selo/chip |  | `css/todos-destinos.css:352` .status-badge.dentro |
| `#0091cc` | fora da paleta | 1 | fundo · botão, hover |  | `css/todos-destinos.css:398` .btn-google-flights:hover |
| `#f59e42` | fora da paleta | 1 | fundo · header/topo |  | `css/todos-destinos.css:449` .hero-section |
| `#fff8f0` | fora da paleta | 1 | fundo · formulário |  | `css/todos-destinos.css:507` .autocomplete-city-group |
| `#f8fdf8` | fora da paleta | 1 | fundo · dica/info |  | `css/todos-destinos.css:766` .custo-hotel-info |
| `#d4edda` | fora da paleta | 1 | borda · dica/info |  | `css/todos-destinos.css:767` .custo-hotel-info |
| `#fff9f0` | fora da paleta | 1 | fundo · dica/info |  | `css/todos-destinos.css:774` .custo-hotel-info.sem-hotel |
| `#ffe0b2` | fora da paleta | 1 | borda · dica/info |  | `css/todos-destinos.css:775` .custo-hotel-info.sem-hotel |
| `#2e7d32` | fora da paleta | 1 | texto | 5.13:1 | `css/todos-destinos.css:785` .custo-hotel-total strong |
| `#a67c52` | fora da paleta | 1 | texto | 3.73:1 ⚠ | `css/todos-destinos.css:798` .custo-hotel-indisponivel |
| `#7a3c0d` | fora da paleta | 1 | texto | 8.47:1 | `css/todos-destinos.css:1009` .destino-via-aeroporto |
| `#fff4ec` | fora da paleta | 1 | fundo · botão, hover |  | `css/todos-destinos.css:1037` .btn-carregar-mais:hover |

### comparar-voos

Arquivos: `public/comparar-voos.html`, `public/assets/css/comparar-voos.css`, `public/assets/js/comparar-voos.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#ffffff` | marca (branco) | 41 | fundo (9); texto (4); fundo · card (3); texto · selecionado, selo/chip (3); texto · botão (3) |  | `css/comparar-voos.css:27` :root<br>`css/comparar-voos.css:59` .header<br>`css/comparar-voos.css:106` .hero-section h1 |
| `#e87722` | marca (laranja) | 40 | texto (6); texto · selo/chip (4); fundo (3); borda · formulário (2); fundo · botão (2) | 2.96:1 ⚠ | `comparar-voos.html:10` <meta name="theme-color" content="#E87722"><br>`css/comparar-voos.css:10` :root<br>`css/comparar-voos.css:77` .tagline |
| `#21272a` | marca (cinza escuro) | 28 | texto (8); texto · selo/chip (8); texto · título (2); variável; texto · formulário | 15.13:1 | `css/comparar-voos.css:23` :root<br>`css/comparar-voos.css:42` body<br>`css/comparar-voos.css:145` .form-group label |
| `#00a3e0` | marca (azul) | 22 | texto (4); borda · selecionado, selo/chip (3); borda · selo/chip, hover (2); fundo · selecionado, selo/chip (2); borda · hover (2) | 2.87:1 ⚠ | `css/comparar-voos.css:13` :root<br>`css/comparar-voos.css:270` .combo-info<br>`css/comparar-voos.css:383` .currency-chip:hover |
| `rgba(255,255,255,0.2)` | branco com transparência | 3 | fundo (2); fundo · selo/chip |  | `css/comparar-voos.css:638` .winner-badge<br>`js/comparar-voos.js:919` style="display:inline-flex;align-items:center;gap:4px;paddin<br>`js/comparar-voos.js:921` onmouseout="this.style.background='rgba(255,255,255,0.2)'"> |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 2 | filter · header/topo; sombra · botão, hover |  | `css/comparar-voos.css:100` .hero-avatar<br>`css/comparar-voos.css:671` .winner-cta:hover |
| `rgba(255,255,255,0.15)` | branco com transparência | 2 | fundo; borda |  | `css/comparar-voos.css:654` .winner-dates-box<br>`js/comparar-voos.js:903` <div style="display:flex;align-items:center;justify-content: |
| `rgba(232,119,34,0.1)` | laranja com transparência | 2 | fundo · erro/aviso, card; fundo · erro/aviso |  | `css/comparar-voos.css:1045` .aviso-volta-card<br>`css/comparar-voos.css:1111` .matrix-aviso |
| `rgba(0,0,0,0.08)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/comparar-voos.css:31` :root |
| `rgba(0,0,0,0.12)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/comparar-voos.css:32` :root |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/comparar-voos.css:33` :root |
| `rgba(255,255,255,0.08)` | branco com transparência | 1 | fundo · header/topo |  | `css/comparar-voos.css:93` .hero-section::before |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | texto · header/topo |  | `css/comparar-voos.css:112` .hero-section p |
| `rgba(232,119,34,.12)` | laranja com transparência | 1 | fundo · selo/chip |  | `css/comparar-voos.css:150` .badge-limit |
| `rgba(232,119,34,0.15)` | laranja com transparência | 1 | sombra · formulário, foco |  | `css/comparar-voos.css:177` .form-input:focus |
| `rgba(232,119,34,.05)` | laranja com transparência | 1 | fundo |  | `css/comparar-voos.css:300` .pax-row:first-child |
| `rgba(232,119,34,0.35)` | laranja com transparência | 1 | sombra · botão |  | `css/comparar-voos.css:402` .btn-submit |
| `rgba(232,119,34,0.45)` | laranja com transparência | 1 | sombra · botão, hover |  | `css/comparar-voos.css:407` .btn-submit:hover |
| `rgba(255,255,255,0.95)` | branco com transparência | 1 | fundo |  | `css/comparar-voos.css:552` .matrix-section::after |
| `rgba(33,39,42,0.25)` | cinza escuro com transparência | 1 | sombra · selecionado, formulário |  | `css/comparar-voos.css:613` .matrix-cell.selected |
| `rgba(255,255,255,0.1)` | branco com transparência | 1 | fundo · card |  | `css/comparar-voos.css:633` .winner-card::before |
| `rgba(232,119,34,.4)` | laranja com transparência | 1 | sombra · formulário |  | `css/comparar-voos.css:841` .range-input::-webkit-slider-thumb |
| `rgba(0,0,0,0.18)` | preto com transparência (sombra/overlay) | 1 | fundo · erro/aviso |  | `css/comparar-voos.css:1037` .aviso-volta |
| `rgba(255,255,255,0.75)` | branco com transparência | 1 | texto |  | `js/comparar-voos.js:908` <div style="font-size:11px;color:rgba(255,255,255,0.75);marg |
| `rgba(255,255,255,0.7)` | branco com transparência | 1 | texto |  | `js/comparar-voos.js:916` <div style="font-size:10px;color:rgba(255,255,255,0.7);">por |
| `rgba(255,255,255,0.35)` | branco com transparência | 1 | fundo |  | `js/comparar-voos.js:920` onmouseover="this.style.background='rgba(255,255,255,0.35)'" |
| `rgba(232,119,34,0.3)` | laranja com transparência | 1 | fundo |  | `js/comparar-voos.js:928` <div class="fade-in" style="animation-delay:.12s;background: |
| `rgba(255,255,255,0.85)` | branco com transparência | 1 | texto |  | `js/comparar-voos.js:935` <div style="font-size:12px;color:rgba(255,255,255,0.85);"> |
| `rgba(255,255,255,0.65)` | branco com transparência | 1 | texto |  | `js/comparar-voos.js:942` <div style="padding-top:10px;font-size:11px;color:rgba(255,2 |
| `#666666` | fora da paleta | 32 | texto (17); texto · selo/chip (6); texto · preço (3); texto · título (2); variável | 5.74:1 | `css/comparar-voos.css:24` :root<br>`css/comparar-voos.css:231` .item-country<br>`css/comparar-voos.css:312` .pax-desc |
| `#e0e4e8` | fora da paleta | 22 | borda (13); borda · formulário (2); borda · selo/chip (2); variável; fundo |  | `css/comparar-voos.css:26` :root<br>`css/comparar-voos.css:166` .form-input<br>`css/comparar-voos.css:284` .pax-selector |
| `#e6f7ff` | fora da paleta | 12 | fundo · selo/chip, hover (2); fundo · hover (2); texto (2); variável; fundo · dica/info | 1.10:1 ⚠ | `css/comparar-voos.css:15` :root<br>`css/comparar-voos.css:269` .combo-info<br>`css/comparar-voos.css:383` .currency-chip:hover |
| `#f5f7fa` | fora da paleta | 12 | fundo (6); fundo · selo/chip (2); variável; borda · formulário; borda |  | `css/comparar-voos.css:25` :root<br>`css/comparar-voos.css:41` body<br>`css/comparar-voos.css:201` .autocomplete-item |
| `#fff3e8` | fora da paleta | 10 | fundo · selecionado (2); variável; fundo · formulário, hover; fundo · selo/chip; fundo · botão, hover | 1.09:1 ⚠ | `css/comparar-voos.css:12` :root<br>`css/comparar-voos.css:204` .autocomplete-item:hover<br>`css/comparar-voos.css:240` .date-chip |
| `#27ae60` | fora da paleta | 10 | texto · selo/chip (2); texto (2); variável; fundo · card; texto · botão | 2.87:1 ⚠ | `css/comparar-voos.css:17` :root<br>`css/comparar-voos.css:315` .pax-desc.free-tag<br>`css/comparar-voos.css:609` .matrix-cell.cheapest |
| `#2ecc71` | fora da paleta | 7 | fundo · card (2); variável; borda; borda · selecionado, hover; borda · card |  | `css/comparar-voos.css:16` :root<br>`css/comparar-voos.css:609` .matrix-cell.cheapest<br>`css/comparar-voos.css:623` .winner-card |
| `#0091cc` | fora da paleta | 6 | variável; texto · preço, header/topo; texto; texto · selecionado, selo/chip; texto · preço | 3.55:1 ⚠ | `css/comparar-voos.css:14` :root<br>`css/comparar-voos.css:578` .price-matrix th.col-header<br>`css/comparar-voos.css:610` .matrix-cell.mid |
| `degradê` | degradê (ver seção 5) | 6 | fundo (3); fundo · header/topo; fundo · card; fundo · card, dica/info |  | `css/comparar-voos.css:82` .hero-section<br>`css/comparar-voos.css:442` .progress-bar<br>`css/comparar-voos.css:552` .matrix-section::after |
| `#d66a1a` | fora da paleta | 5 | variável; fundo · botão, hover; texto · preço, header/topo; texto; fundo | 3.54:1 ⚠ | `css/comparar-voos.css:11` :root<br>`css/comparar-voos.css:407` .btn-submit:hover<br>`css/comparar-voos.css:583` .price-matrix th.row-header |
| `#e8f8f0` | fora da paleta | 5 | variável; fundo; fundo · selecionado, hover; fundo · card; fundo · botão, compartilhar |  | `css/comparar-voos.css:18` :root<br>`css/comparar-voos.css:609` .matrix-cell.cheapest<br>`css/comparar-voos.css:861` .stops-opt:hover, .stops-opt.checked |
| `#e74c3c` | fora da paleta | 2 | variável; texto | 3.82:1 ⚠ | `css/comparar-voos.css:19` :root<br>`css/comparar-voos.css:956` .leg-layover.overnight |
| `#fdedec` | fora da paleta | 2 | variável; fundo |  | `css/comparar-voos.css:20` :root<br>`css/comparar-voos.css:956` .leg-layover.overnight |
| `#f39c12` | fora da paleta | 2 | variável; texto | 2.19:1 ⚠ | `css/comparar-voos.css:21` :root<br>`css/comparar-voos.css:954` .leg-layover |
| `#fef9e7` | fora da paleta | 2 | variável; fundo |  | `css/comparar-voos.css:22` :root<br>`css/comparar-voos.css:953` .leg-layover |
| `#7a3c0d` | fora da paleta | 2 | texto · erro/aviso, card; texto · erro/aviso | 8.47:1 | `css/comparar-voos.css:1044` .aviso-volta-card<br>`css/comparar-voos.css:1110` .matrix-aviso |
| `#f5f5f5` | fora da paleta | 2 | texto (2) | 1.09:1 ⚠ | `js/comparar-voos.js:59` Basic Economy':<br>`js/comparar-voos.js:1513` const fareInfo = this.FARE_TYPE_MAP[voo.fare_type] \|\| { labe |
| `#f59e42` | fora da paleta | 1 | fundo · header/topo |  | `css/comparar-voos.css:82` .hero-section |
| `#aaaaaa` | fora da paleta | 1 | texto · formulário | 2.32:1 ⚠ | `css/comparar-voos.css:179` .form-input::placeholder |
| `#fff8f0` | fora da paleta | 1 | fundo · formulário |  | `css/comparar-voos.css:207` .autocomplete-city-group |
| `#fff0e0` | fora da paleta | 1 | fundo · formulário, hover |  | `css/comparar-voos.css:211` .autocomplete-city-group:hover |
| `rgba(46,204,113,0.3)` | fora da paleta | 1 | sombra · card |  | `css/comparar-voos.css:627` .winner-card |
| `#edf0f3` | fora da paleta | 1 | fundo · hover |  | `css/comparar-voos.css:754` .filter-bar:hover |
| `#25d366` | fora da paleta | 1 | fundo · botão, compartilhar |  | `css/comparar-voos.css:990` .btn-share-whatsapp |
| `#5f6b7a` | fora da paleta | 1 | fundo · card, dica/info |  | `css/comparar-voos.css:1066` .winner-card-indicativo |
| `#46505c` | fora da paleta | 1 | fundo · card, dica/info |  | `css/comparar-voos.css:1066` .winner-card-indicativo |
| `#6b7280` | fora da paleta hoje; vira --cor-texto-secundario / --cor-alta | 1 | texto · dica/info | 4.83:1 | `css/comparar-voos.css:1085` .stats-row-indicativo .stat-detail |
| `#4b5563` | fora da paleta | 1 | texto | 7.56:1 | `css/comparar-voos.css:1129` .matrix-legenda-item |
| `#7b2fbe` | fora da paleta | 1 | texto | 7.02:1 | `js/comparar-voos.js:63` Business': |
| `#f3e8ff` | fora da paleta | 1 | texto | 1.18:1 ⚠ | `js/comparar-voos.js:63` Business': |
| `#b8860b` | fora da paleta | 1 | texto | 3.25:1 ⚠ | `js/comparar-voos.js:64` First': |
| `#fffde7` | fora da paleta | 1 | texto | 1.03:1 ⚠ | `js/comparar-voos.js:64` First': |

### voos-baratos

Arquivos: `public/voos-baratos.html`, `public/assets/css/voos-baratos.css`, `public/assets/js/voos-baratos.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#ffffff` | marca (branco) | 33 | fundo (4); fundo · card (3); fundo · selo/chip (3); fundo · botão (3); fundo · formulário (2) |  | `css/voos-baratos.css:24` :root<br>`css/voos-baratos.css:59` .header<br>`css/voos-baratos.css:135` .hero-section h1 |
| `#e87722` | marca (laranja) | 26 | fundo (5); texto (3); borda · formulário (2); fundo · botão (2); variável | 2.96:1 ⚠ | `voos-baratos.html:8` <meta name="theme-color" content="#E87722"><br>`css/voos-baratos.css:10` :root<br>`css/voos-baratos.css:82` .tagline |
| `#21272a` | marca (cinza escuro) | 20 | texto (5); texto · selo/chip (2); texto · título (2); texto · preço (2); variável | 15.13:1 | `css/voos-baratos.css:20` :root<br>`css/voos-baratos.css:43` body<br>`css/voos-baratos.css:184` .form-group label |
| `#00a3e0` | marca (azul) | 10 | fundo (2); variável; borda · selo/chip, hover; borda · selecionado, selo/chip; fundo · selecionado, selo/chip | 2.87:1 ⚠ | `css/voos-baratos.css:13` :root<br>`css/voos-baratos.css:375` .currency-chip:hover<br>`css/voos-baratos.css:380` .currency-chip.active |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 4 | sombra (2); filter · header/topo; sombra · botão, hover |  | `css/voos-baratos.css:128` .hero-avatar<br>`css/voos-baratos.css:323` .duration-slider::-webkit-slider-thumb<br>`css/voos-baratos.css:334` .duration-slider::-moz-range-thumb |
| `rgba(255,255,255,0.2)` | branco com transparência | 2 | fundo · selo/chip (2) |  | `css/voos-baratos.css:580` .winner-badge<br>`css/voos-baratos.css:1219` .winner-detail-chip |
| `rgba(0,0,0,0.08)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/voos-baratos.css:28` :root |
| `rgba(0,0,0,0.12)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/voos-baratos.css:29` :root |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/voos-baratos.css:30` :root |
| `rgba(255,255,255,0.08)` | branco com transparência | 1 | fundo · header/topo |  | `css/voos-baratos.css:104` .hero-section::before |
| `rgba(255,255,255,0.06)` | branco com transparência | 1 | fundo · header/topo |  | `css/voos-baratos.css:115` .hero-section::after |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | texto · header/topo |  | `css/voos-baratos.css:142` .hero-section p |
| `rgba(232,119,34,0.15)` | laranja com transparência | 1 | sombra · formulário, foco |  | `css/voos-baratos.css:211` .form-input:focus |
| `rgba(232,119,34,0.35)` | laranja com transparência | 1 | sombra · botão |  | `css/voos-baratos.css:400` .btn-submit |
| `rgba(232,119,34,0.45)` | laranja com transparência | 1 | sombra · botão, hover |  | `css/voos-baratos.css:407` .btn-submit:hover |
| `rgba(255,255,255,0.1)` | branco com transparência | 1 | fundo · card |  | `css/voos-baratos.css:572` .winner-card::before |
| `rgba(255,255,255,0.15)` | branco com transparência | 1 | fundo |  | `css/voos-baratos.css:609` .winner-dates |
| `rgba(33,39,42,0.12)` | cinza escuro com transparência | 1 | sombra · selecionado, formulário |  | `css/voos-baratos.css:1045` .chart-bar.selected |
| `rgba(255,255,255,0.95)` | branco com transparência | 1 | texto · selo/chip |  | `css/voos-baratos.css:1224` .winner-detail-chip |
| `#666666` | fora da paleta | 21 | texto (10); texto · dica/info (2); texto · selo/chip (2); variável; texto · selo/chip, card | 5.74:1 | `css/voos-baratos.css:21` :root<br>`css/voos-baratos.css:276` .item-country<br>`css/voos-baratos.css:296` .duration-tick |
| `#f5f7fa` | fora da paleta | 10 | fundo (3); fundo · selo/chip (2); variável; borda · formulário; borda |  | `css/voos-baratos.css:22` :root<br>`css/voos-baratos.css:42` body<br>`css/voos-baratos.css:237` .autocomplete-item |
| `#e0e4e8` | fora da paleta | 9 | fundo (2); borda · selo/chip (2); variável; borda · formulário; borda · rodapé |  | `css/voos-baratos.css:23` :root<br>`css/voos-baratos.css:200` .form-input<br>`css/voos-baratos.css:308` .duration-slider |
| `degradê` | degradê (ver seção 5) | 9 | fundo (6); fundo · header/topo; fundo · botão; fundo · card |  | `css/voos-baratos.css:90` .hero-section<br>`css/voos-baratos.css:391` .btn-submit<br>`css/voos-baratos.css:471` .progress-bar |
| `#2ecc71` | fora da paleta | 8 | fundo (2); variável; fundo · card; texto · card; borda | 2.10:1 ⚠ | `css/voos-baratos.css:16` :root<br>`css/voos-baratos.css:555` .winner-card<br>`css/voos-baratos.css:692` .stat-card-value.green |
| `#27ae60` | fora da paleta | 7 | variável; fundo · card; texto · botão; fundo; texto · preço | 2.87:1 ⚠ | `css/voos-baratos.css:17` :root<br>`css/voos-baratos.css:555` .winner-card<br>`css/voos-baratos.css:643` .winner-cta |
| `#0091cc` | fora da paleta | 5 | variável; fundo; fundo · link, hover; texto; texto · botão, hover, compartilhar | 3.55:1 ⚠ | `css/voos-baratos.css:14` :root<br>`css/voos-baratos.css:776` .chart-bar.normal<br>`css/voos-baratos.css:920` .top-link:hover |
| `#e6f7ff` | fora da paleta | 5 | variável; fundo · selo/chip, hover; fundo · hover; fundo; fundo · botão, hover, compartilhar |  | `css/voos-baratos.css:15` :root<br>`css/voos-baratos.css:376` .currency-chip:hover<br>`css/voos-baratos.css:847` .top-item:hover |
| `#d66a1a` | fora da paleta | 4 | variável; fundo · botão; fundo; texto | 3.54:1 ⚠ | `css/voos-baratos.css:11` :root<br>`css/voos-baratos.css:391` .btn-submit<br>`css/voos-baratos.css:780` .chart-bar.expensive |
| `#fff3e8` | fora da paleta | 4 | variável; fundo · formulário, hover; fundo · Tripinha, dica/info; fundo |  | `css/voos-baratos.css:12` :root<br>`css/voos-baratos.css:245` .autocomplete-item:hover<br>`css/voos-baratos.css:696` .tripinha-tip |
| `#e8f8f0` | fora da paleta | 4 | fundo (2); variável; fundo · botão, compartilhar |  | `css/voos-baratos.css:18` :root<br>`css/voos-baratos.css:852` .top-item.rank-1<br>`css/voos-baratos.css:1279` .insight-low |
| `#e74c3c` | fora da paleta | 1 | variável |  | `css/voos-baratos.css:19` :root |
| `#f59e42` | fora da paleta | 1 | fundo · header/topo |  | `css/voos-baratos.css:90` .hero-section |
| `rgba(255,107,0,0.18)` | fora da paleta | 1 | sombra · hover, foco |  | `css/voos-baratos.css:339` .duration-slider:hover::-webkit-slider-thumb, .duration-slid |
| `#fff8e1` | fora da paleta | 1 | fundo |  | `css/voos-baratos.css:534` .fallback-notice |
| `#ffe082` | fora da paleta | 1 | borda |  | `css/voos-baratos.css:535` .fallback-notice |
| `#5f4c00` | fora da paleta | 1 | texto | 8.33:1 | `css/voos-baratos.css:539` .fallback-notice |
| `#3d2f00` | fora da paleta | 1 | texto | 13.08:1 | `css/voos-baratos.css:550` .fallback-text strong |
| `rgba(46,204,113,0.3)` | fora da paleta | 1 | sombra · card |  | `css/voos-baratos.css:562` .winner-card |
| `#25d366` | fora da paleta | 1 | fundo · botão, compartilhar |  | `css/voos-baratos.css:1359` .btn-share-whatsapp |
| `#1fb855` | fora da paleta | 1 | fundo · botão, hover, compartilhar |  | `css/voos-baratos.css:1364` .btn-share-whatsapp:hover |
| `rgba(37,211,102,0.4)` | fora da paleta | 1 | sombra · botão, hover, compartilhar |  | `css/voos-baratos.css:1366` .btn-share-whatsapp:hover |
| `#fff8f0` | fora da paleta | 1 | fundo · formulário |  | `css/voos-baratos.css:1407` .autocomplete-city-group |
| `#e0e0e0` | fora da paleta | 1 | borda · selo/chip |  | `css/voos-baratos.css:1420` .voo-filtro-chip |
| `#555555` | fora da paleta | 1 | texto · selo/chip | 7.46:1 | `css/voos-baratos.css:1426` .voo-filtro-chip |
| `#777777` | fora da paleta | 1 | texto · dica/info | 4.48:1 ⚠ | `css/voos-baratos.css:1438` .voo-filtros-nota |
| `#2e9e5b` | fora da paleta | 1 | texto · selo/chip | 3.41:1 ⚠ | `css/voos-baratos.css:1467` .top-lowest-badge |

### voos

Arquivos: `public/voos.html`, `public/assets/css/voos.css`, `public/assets/js/voos.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 44 | texto (5); fundo (5); fundo · formulário (4); ícone/SVG (2); borda · formulário (2) | 2.96:1 ⚠ | `voos.html:9` <meta name="theme-color" content="#E87722"><br>`voos.html:160` function()<br>`voos.html:183` function() |
| `#ffffff` | marca (branco) | 33 | fundo (7); texto (4); borda · formulário (4); fundo · formulário (3); fundo · botão (3) |  | `css/voos.css:25` :root<br>`css/voos.css:35` .header<br>`css/voos.css:45` .search-section |
| `#21272a` | marca (cinza escuro) | 10 | texto (4); texto · formulário (2); variável; texto · link, header/topo, hover; texto · header/topo | 15.13:1 | `css/voos.css:22` :root<br>`css/voos.css:32` body<br>`css/voos.css:41` .nav-link:hover |
| `#00a3e0` | marca (azul) | 7 | texto (2); fundo (2); variável; texto · link; texto · botão | 2.87:1 ⚠ | `css/voos.css:18` :root<br>`css/voos.css:76` .sf-dd-type.t-air<br>`css/voos.css:123` .progress-fill |
| `rgba(0,0,0,.2)` | preto com transparência (sombra/overlay) | 4 | sombra · formulário (4) |  | `css/voos.css:194` .fp-dual-range input[type="range"]::-webkit-slider-thumb<br>`css/voos.css:195` .fp-dual-range input[type="range"]::-moz-range-thumb<br>`css/voos.css:200` .fp-single-range input[type="range"]::-webkit-slider-thumb |
| `rgba(0,0,0,.06)` | preto com transparência (sombra/overlay) | 3 | sombra (2); sombra · card |  | `css/voos.css:27` :root<br>`css/voos.css:28` :root<br>`css/voos.css:217` .flight-card |
| `rgba(232,119,34,.3)` | laranja com transparência | 3 | sombra · botão; sombra · hover; sombra · card |  | `css/voos.css:95` .sf-btn-search<br>`css/voos.css:260` .fc-book:hover<br>`css/voos.css:309` @keyframes cardHighlight » 40% |
| `rgba(0,0,0,.1)` | preto com transparência (sombra/overlay) | 2 | sombra (2) |  | `css/voos.css:27` :root<br>`css/voos.css:29` :root |
| `rgba(232,119,34,.1)` | laranja com transparência | 2 | fundo · formulário; borda · formulário |  | `css/voos.css:293` .flatpickr-day.inRange<br>`css/voos.css:293` .flatpickr-day.inRange |
| `rgba(0,0,0,.07)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/voos.css:28` :root |
| `rgba(0,0,0,.05)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/voos.css:29` :root |
| `rgba(232,119,34,.35)` | laranja com transparência | 1 | sombra · botão, hover |  | `css/voos.css:96` .sf-btn-search:hover |
| `rgba(0,0,0,.3)` | preto com transparência (sombra/overlay) | 1 | fundo |  | `css/voos.css:296` .filter-overlay |
| `rgba(232,119,34,.5)` | laranja com transparência | 1 | sombra · card |  | `css/voos.css:309` @keyframes cardHighlight » 0% |
| `rgba(255,255,255,0.08)` | branco com transparência | 1 | fundo · header/topo |  | `css/voos.css:374` .hero-section::before |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 1 | filter · header/topo |  | `css/voos.css:387` .hero-avatar |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | texto · header/topo |  | `css/voos.css:400` .hero-section p |
| `#e5e7eb` | fora da paleta hoje; vira --cor-borda | 23 | borda (7); fundo · formulário (4); borda · botão (2); borda · preço (2); borda · rodapé (2) |  | `css/voos.css:24` :root<br>`css/voos.css:35` .header<br>`css/voos.css:45` .search-section |
| `#9ca3af` | fora da paleta | 19 | texto (10); texto · preço (2); variável; texto · formulário; texto · dica/info | 2.54:1 ⚠ | `css/voos.css:23` :root<br>`css/voos.css:60` .sf-field input::placeholder<br>`css/voos.css:74` .sf-dd-sub |
| `#6c757d` | fora da paleta | 15 | texto (7); variável; texto · header/topo; texto · selo/chip, formulário; texto · card | 4.69:1 | `css/voos.css:23` :root<br>`css/voos.css:51` .search-hero p<br>`css/voos.css:58` .sf-field label |
| `#f9fafb` | fora da paleta | 12 | fundo (3); fundo · hover (3); fundo · botão, hover (2); variável; fundo · dica/info |  | `css/voos.css:24` :root<br>`css/voos.css:32` body<br>`css/voos.css:116` .empty-tips |
| `#f3f4f6` | fora da paleta | 10 | borda (4); fundo (2); variável; fundo · link, header/topo, hover; borda · header/topo |  | `css/voos.css:24` :root<br>`css/voos.css:41` .nav-link:hover<br>`css/voos.css:77` .sf-dd-type.t-city |
| `#525960` | fora da paleta | 9 | texto · botão (3); texto · selo/chip (2); variável; texto · link, header/topo; texto · dica/info | 7.10:1 | `css/voos.css:23` :root<br>`css/voos.css:40` .nav-link<br>`css/voos.css:88` .pax-btn |
| `#fff3e8` | fora da paleta | 8 | fundo · selo/chip (2); variável; fundo · selecionado, link, header/topo; fundo · hover; fundo |  | `css/voos.css:17` :root<br>`css/voos.css:42` .nav-link.active<br>`css/voos.css:63` .sf-swap:hover |
| `#1a1d21` | fora da paleta | 7 | texto (2); texto · preço (2); variável; texto · header/topo, título; texto · título, card | 16.91:1 | `css/voos.css:22` :root<br>`css/voos.css:50` .search-hero h1<br>`css/voos.css:102` .route-city |
| `#d1d5db` | fora da paleta | 6 | borda · botão, hover (2); variável; borda · botão; texto; borda · card, hover | 1.47:1 ⚠ | `css/voos.css:24` :root<br>`css/voos.css:88` .pax-btn<br>`css/voos.css:105` .route-meta .dot |
| `#d06a1d` | fora da paleta | 5 | fundo · botão, hover (2); variável; texto · selecionado; fundo · hover | 3.64:1 ⚠ | `css/voos.css:16` :root<br>`css/voos.css:96` .sf-btn-search:hover<br>`css/voos.css:129` .btn-primary:hover |
| `#e8f7fd` | fora da paleta | 4 | fundo (2); variável; fundo · botão, hover |  | `css/voos.css:19` :root<br>`css/voos.css:76` .sf-dd-type.t-air<br>`css/voos.css:258` .fc-gate-more |
| `#394046` | fora da paleta | 4 | texto (2); variável; texto · selo/chip | 10.52:1 | `css/voos.css:22` :root<br>`css/voos.css:140` .sort-label<br>`css/voos.css:164` .fp-opt |
| `degradê` | degradê (ver seção 5) | 4 | fundo (3); fundo · header/topo |  | `css/voos.css:45` .search-section<br>`css/voos.css:123` .progress-fill<br>`css/voos.css:301` .searching-banner-inner |
| `#dc2626` | fora da paleta | 4 | borda · selo/chip, hover; texto · selo/chip, hover; texto; texto · erro/aviso | 4.83:1 | `css/voos.css:153` .filter-chip.fc-clear:hover<br>`css/voos.css:153` .filter-chip.fc-clear:hover<br>`css/voos.css:233` .fc-stops.s2 |
| `#0d9f6e` | fora da paleta | 3 | texto (2); variável | 3.39:1 ⚠ | `css/voos.css:20` :root<br>`css/voos.css:233` .fc-stops.s0<br>`css/voos.css:246` .fc-bag-yes |
| `#fef2f2` | fora da paleta | 2 | fundo · selo/chip, hover; fundo · erro/aviso |  | `css/voos.css:153` .filter-chip.fc-clear:hover<br>`css/voos.css:313` .sf-ac-error |
| `#b45309` | fora da paleta | 2 | texto (2) | 5.02:1 | `css/voos.css:250` .fc-currency-warn<br>`css/voos.css:272` .fc-mo-cur-warn |
| `#ecfdf5` | fora da paleta | 1 | variável |  | `css/voos.css:21` :root |
| `#fffaf5` | fora da paleta | 1 | fundo |  | `css/voos.css:45` .search-section |
| `#fff8f3` | fora da paleta | 1 | fundo · hover |  | `css/voos.css:70` .sf-dd-item:hover |
| `#fff3e0` | fora da paleta | 1 | fundo |  | `css/voos.css:301` .searching-banner-inner |
| `#fff8e1` | fora da paleta | 1 | fundo |  | `css/voos.css:301` .searching-banner-inner |
| `#ffe0b2` | fora da paleta | 1 | borda |  | `css/voos.css:301` .searching-banner-inner |
| `#e65100` | fora da paleta | 1 | texto | 3.79:1 ⚠ | `css/voos.css:301` .searching-banner-inner |
| `#2e7d32` | fora da paleta | 1 | texto · preço | 5.13:1 | `css/voos.css:307` @keyframes priceFlash » 50% |
| `#f59e42` | fora da paleta | 1 | fundo · header/topo |  | `css/voos.css:360` .hero-section |
| `#8a8a8a` | fora da paleta | 1 | texto | 3.45:1 ⚠ | `css/voos.css:420` .results-last-update |
| `#999999` | fora da paleta | 1 | texto | 2.85:1 ⚠ | `js/voos.js:166` : '<div style="padding:12px;color:#999;font-size:13px">Nenhu |

### vai-e-vem

Arquivos: `public/vai-e-vem.html`, `public/assets/css/vai-e-vem.css`, `public/assets/js/vai-e-vem.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#ffffff` | marca (branco) | 11 | fundo · selo/chip (3); texto · selecionado, selo/chip (2); fundo; fundo · Tripinha; texto · selo/chip, feriado |  | `css/vai-e-vem.css:46` .persona-chip<br>`css/vai-e-vem.css:69` .dia-chip<br>`css/vai-e-vem.css:87` .dia-chip.active |
| `#00a3e0` | marca (azul) | 7 | borda · selo/chip, hover; borda · selecionado, selo/chip; fundo · selecionado, selo/chip; texto · selo/chip; texto · link | 2.87:1 ⚠ | `css/vai-e-vem.css:128` .mes-chip:hover<br>`css/vai-e-vem.css:133` .mes-chip.active<br>`css/vai-e-vem.css:134` .mes-chip.active |
| `#e87722` | marca (laranja) | 6 | texto; borda · selo/chip, hover; borda · selecionado, selo/chip; fundo · selecionado, selo/chip; borda · Tripinha | 2.96:1 ⚠ | `vai-e-vem.html:9` <meta name="theme-color" content="#E87722"><br>`css/vai-e-vem.css:80` .dia-chip:hover<br>`css/vai-e-vem.css:85` .dia-chip.active |
| `#21272a` | marca (cinza escuro) | 2 | texto · selo/chip; texto · título | 15.13:1 | `css/vai-e-vem.css:48` .persona-chip<br>`css/vai-e-vem.css:212` .legenda-titulo strong |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | borda · header/topo |  | `css/vai-e-vem.css:20` .hero-avatar-circle |
| `rgba(0,0,0,0.18)` | preto com transparência (sombra/overlay) | 1 | sombra · header/topo |  | `css/vai-e-vem.css:22` .hero-avatar-circle |
| `rgba(33,39,42,0.22)` | cinza escuro com transparência | 1 | borda · selo/chip |  | `css/vai-e-vem.css:47` .persona-chip |
| `rgba(255,255,255,0.22)` | branco com transparência | 1 | fundo · selo/chip, feriado |  | `css/vai-e-vem.css:276` .feriado-tag |
| `rgba(255,255,255,0.5)` | branco com transparência | 1 | borda · selo/chip, feriado |  | `css/vai-e-vem.css:277` .feriado-tag |
| `rgba(232,119,34,0.45)` | laranja com transparência | 1 | sombra · botão |  | `css/vai-e-vem.css:458` @media (max-width: 768px) » .form-section .btn-submit |
| `rgba(232,119,34,0.1)` | laranja com transparência | 1 | fundo · erro/aviso |  | `css/vai-e-vem.css:513` .opcao-aviso |
| `#e0e4e8` | fora da paleta | 5 | borda · selo/chip (2); borda · card (2); borda |  | `css/vai-e-vem.css:67` .dia-chip<br>`css/vai-e-vem.css:113` .mes-chip<br>`css/vai-e-vem.css:197` .legenda-classes |
| `#666666` | fora da paleta | 5 | texto (3); texto · dica/info (2) | 5.74:1 | `css/vai-e-vem.css:92` .dias-hint<br>`css/vai-e-vem.css:256` .escolha-motivo<br>`css/vai-e-vem.css:299` .semanas-hint |
| `#e6f7ff` | fora da paleta | 4 | fundo · dica/info; fundo · selo/chip, hover; fundo · selo/chip; fundo · hover |  | `css/vai-e-vem.css:93` .dias-hint<br>`css/vai-e-vem.css:129` .mes-chip:hover<br>`css/vai-e-vem.css:169` .badge-normal |
| `#27ae60` | fora da paleta | 3 | texto · selo/chip; texto · preço; texto | 2.87:1 ⚠ | `css/vai-e-vem.css:160` .badge-barato<br>`css/vai-e-vem.css:250` .escolha-preco<br>`css/vai-e-vem.css:359` .semana-desde strong |
| `#2ecc71` | fora da paleta | 3 | texto · selo/chip; borda · card; contorno/foco | 2.10:1 ⚠ | `css/vai-e-vem.css:165` .badge-barato::before<br>`css/vai-e-vem.css:319` .semana-card.classe-barato<br>`css/vai-e-vem.css:390` .opcao-row.opcao-melhor |
| `#e74c3c` | fora da paleta | 3 | texto · selo/chip (2); borda · card | 3.82:1 ⚠ | `css/vai-e-vem.css:180` .badge-caro<br>`css/vai-e-vem.css:185` .badge-caro::before<br>`css/vai-e-vem.css:327` .semana-card.classe-caro |
| `#fff3e8` | fora da paleta | 2 | fundo · selo/chip, hover; fundo · feriado |  | `css/vai-e-vem.css:81` .dia-chip:hover<br>`css/vai-e-vem.css:347` .semana-feriado |
| `#d66a1a` | fora da paleta | 2 | contorno/foco · selo/chip, foco; texto · feriado | 3.54:1 ⚠ | `css/vai-e-vem.css:142` .dia-chip:focus-visible, .mes-chip:focus-visible, .currency-<br>`css/vai-e-vem.css:346` .semana-feriado |
| `#0091cc` | fora da paleta | 2 | texto · selo/chip; fundo · link, hover | 3.55:1 ⚠ | `css/vai-e-vem.css:170` .badge-normal<br>`css/vai-e-vem.css:438` .opcao-link:hover |
| `#555555` | fora da paleta | 2 | texto; texto · título | 7.46:1 | `css/vai-e-vem.css:202` .legenda-classes<br>`css/vai-e-vem.css:208` .legenda-titulo |
| `#fff6ec` | fora da paleta | 1 | fundo · header/topo |  | `css/vai-e-vem.css:21` .hero-avatar-circle |
| `#e8f8f0` | fora da paleta | 1 | fundo · selo/chip |  | `css/vai-e-vem.css:159` .badge-barato |
| `#fdedeb` | fora da paleta | 1 | fundo · selo/chip |  | `css/vai-e-vem.css:179` .badge-caro |
| `#f5f7fa` | fora da paleta | 1 | fundo |  | `css/vai-e-vem.css:381` .opcao-row |
| `#888888` | fora da paleta | 1 | texto | 3.54:1 ⚠ | `css/vai-e-vem.css:411` .opcao-meta |
| `#777777` | fora da paleta | 1 | texto | 4.48:1 ⚠ | `css/vai-e-vem.css:505` .legenda-contexto |
| `#7a3c0d` | fora da paleta | 1 | texto · erro/aviso | 8.47:1 | `css/vai-e-vem.css:512` .opcao-aviso |

### escapadas (+ /escapadas/:cidade)

Arquivos: `api/escapadas-page.js`, `public/assets/css/escapadas.css`, `public/assets/js/escapadas-page.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#ffffff` | marca (branco) | 7 | texto · botão, hover, compartilhar; fundo · selo/chip; texto · feriado; texto · link, feriado; fundo · feriado |  | `css/escapadas.css:38` .dest-share-btn:hover<br>`css/escapadas.css:61` .janela-chip<br>`css/escapadas.css:133` .feriado-bar |
| `#e87722` | marca (laranja) | 6 | style · link; texto; fundo · botão, hover, compartilhar; borda · selecionado, selo/chip; texto · selo/chip, preço | 2.96:1 ⚠ | `api/escapadas-page.js:125` <p style="margin-top:16px;"><a href="/escapadas" style="colo<br>`api/escapadas-page.js:180` if (janelaExplicita)<br>`css/escapadas.css:37` .dest-share-btn:hover |
| `#21272a` | marca (cinza escuro) | 2 | texto · botão, compartilhar; texto · selo/chip | 15.13:1 | `css/escapadas.css:26` .dest-share-btn<br>`css/escapadas.css:86` .janela-chip-rotulo |
| `rgba(255,255,255,0.92)` | branco com transparência | 1 | fundo · botão, compartilhar |  | `css/escapadas.css:25` .dest-share-btn |
| `rgba(255,255,255,0.2)` | branco com transparência | 1 | fundo · link, feriado |  | `css/escapadas.css:145` .feriado-bar-link |
| `rgba(255,255,255,0.5)` | branco com transparência | 1 | borda · link, feriado |  | `css/escapadas.css:146` .feriado-bar-link |
| `rgba(255,255,255,0.35)` | branco com transparência | 1 | fundo · link, feriado, hover |  | `css/escapadas.css:157` .feriado-bar-link:hover |
| `rgba(232,119,34,0.1)` | laranja com transparência | 1 | fundo · erro/aviso |  | `css/escapadas.css:263` .dest-aviso-viabilidade |
| `#7b3fa0` | fora da paleta | 8 | texto · selo/chip, feriado; borda · selecionado, selo/chip, feriado; texto · selo/chip, preço, feriado; fundo · feriado; borda · feriado | 6.86:1 | `css/escapadas.css:108` .janela-chip-feriado .janela-chip-rotulo<br>`css/escapadas.css:112` .janela-chip-feriado.active<br>`css/escapadas.css:117` .janela-chip-feriado .janela-chip-preco |
| `#666666` | fora da paleta | 5 | texto · feriado (2); texto · selo/chip; texto · selo/chip, preço; texto · formulário | 5.74:1 | `css/escapadas.css:91` .janela-chip-datas<br>`css/escapadas.css:102` .janela-chip-preco-vazio<br>`css/escapadas.css:172` .calendario-sub |
| `#f7f0fb` | fora da paleta | 2 | fundo · selecionado, selo/chip, feriado; fundo · link, feriado |  | `css/escapadas.css:113` .janela-chip-feriado.active<br>`css/escapadas.css:228` .feriado-item-link |
| `#fff4eb` | fora da paleta | 1 | fundo · selecionado, selo/chip |  | `css/escapadas.css:79` .janela-chip.active |
| `#9c5fc4` | fora da paleta | 1 | fundo · feriado |  | `css/escapadas.css:132` .feriado-bar |
| `degradê` | degradê (ver seção 5) | 1 | fundo · feriado |  | `css/escapadas.css:132` .feriado-bar |
| `#6b6b6b` | fora da paleta | 1 | texto · erro/aviso | 5.33:1 | `css/escapadas.css:251` .horarios-aviso |
| `#7a3c0d` | fora da paleta | 1 | texto · erro/aviso | 8.47:1 | `css/escapadas.css:262` .dest-aviso-viabilidade |
| `#333333` | fora da paleta | 1 | fundo |  | `js/escapadas-page.js:1023` toast.style.cssText = 'position:fixed;bottom:80px;left:50%;t |

### destinos-baratos (+ /destinos-baratos/:cidade)

Arquivos: `api/destinos-baratos-page.js`, `public/assets/css/discovery.css`, `public/assets/js/discovery-page.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 36 | texto (6); texto · selo/chip (3); borda (3); style · link; variável | 2.96:1 ⚠ | `api/destinos-baratos-page.js:116` <p style="margin-top:16px;"><a href="/destinos-baratos" styl<br>`api/destinos-baratos-page.js:164` :<br>`css/discovery.css:10` :root |
| `#ffffff` | marca (branco) | 33 | fundo (5); texto · botão, compartilhar (3); fundo · formulário (2); fundo · selo/chip (2); texto · selecionado, selo/chip (2) |  | `css/discovery.css:18` :root<br>`css/discovery.css:44` .discovery-hero<br>`css/discovery.css:87` .city-search-box |
| `#21272a` | marca (cinza escuro) | 19 | texto (8); texto · formulário (2); variável; texto · selecionado, dica/info; texto · variação, título | 15.13:1 | `css/discovery.css:15` :root<br>`css/discovery.css:31` body<br>`css/discovery.css:105` #city-search-input |
| `#00a3e0` | marca (azul) | 15 | texto (3); variável; borda · foco; fundo · botão; borda · selo/chip, hover | 2.87:1 ⚠ | `css/discovery.css:12` :root<br>`css/discovery.css:208` .suggestion-manual .suggestion-name<br>`css/discovery.css:385` .smart-search-box:focus-within |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 2 | sombra (2) |  | `css/discovery.css:22` :root<br>`css/discovery.css:91` .city-search-box |
| `rgba(232,119,34,0.08)` | laranja com transparência | 2 | fundo · selo/chip, hover; fundo · hover |  | `css/discovery.css:271` .origin-chip-more:hover<br>`css/discovery.css:871` .dest-acao:hover |
| `rgba(33,39,42,0.1)` | cinza escuro com transparência | 2 | borda (2) |  | `css/discovery.css:852` .dest-acoes<br>`css/discovery.css:870` .dest-acao + .dest-acao |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/discovery.css:21` :root |
| `rgba(255,255,255,0.4)` | branco com transparência | 1 | borda · header/topo |  | `css/discovery.css:59` .hero-avatar |
| `rgba(0,0,0,0.18)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/discovery.css:138` .city-suggestions |
| `rgba(255,255,255,0.8)` | branco com transparência | 1 | texto · selecionado |  | `css/discovery.css:178` .city-suggestion-item.active .suggestion-meta |
| `rgba(0,163,224,0.1)` | azul com transparência | 1 | sombra · foco |  | `css/discovery.css:387` .smart-search-box:focus-within |
| `rgba(255,255,255,0.3)` | branco com transparência | 1 | borda |  | `css/discovery.css:444` .search-spinner |
| `rgba(232,119,34,0.4)` | laranja com transparência | 1 | sombra · botão, hover |  | `css/discovery.css:1035` .cta-button:hover |
| `rgba(0,0,0,0.25)` | preto com transparência (sombra/overlay) | 1 | sombra · compartilhar |  | `css/discovery.css:1056` .share-fab-discovery |
| `rgba(0,0,0,0.5)` | preto com transparência (sombra/overlay) | 1 | fundo · compartilhar |  | `css/discovery.css:1067` .share-overlay |
| `#666666` | fora da paleta | 27 | texto (13); texto · selo/chip (4); texto · variação (3); variável; texto · selecionado | 5.74:1 | `css/discovery.css:16` :root<br>`css/discovery.css:123` .city-search-clear<br>`css/discovery.css:151` .suggestions-group-label |
| `#4caf50` | fora da paleta | 11 | texto · selo/chip (2); texto · variação (2); fundo · selo/chip, variação (2); variável; fundo · selecionado, selo/chip, preço, dica/info | 2.78:1 ⚠ | `css/discovery.css:13` :root<br>`css/discovery.css:199` .suggestion-badge-auto<br>`css/discovery.css:318` .badge-auto |
| `#e0e0e0` | fora da paleta | 7 | borda · selo/chip (2); borda (2); fundo; borda · formulário; fundo · botão, compartilhar |  | `css/discovery.css:239` .origin-chip<br>`css/discovery.css:377` .smart-search-box<br>`css/discovery.css:431` .smart-search-clear |
| `degradê` | degradê (ver seção 5) | 5 | fundo · header/topo; fundo · Tripinha; fundo · Tripinha, card; fundo · botão; fundo · compartilhar |  | `css/discovery.css:42` .discovery-hero<br>`css/discovery.css:341` .tripinha-insight-bar<br>`css/discovery.css:675` .tripinha-pick-card |
| `#6b7280` | fora da paleta hoje; vira --cor-texto-secundario / --cor-alta | 5 | texto (2); texto · erro/aviso (2); texto · dica/info | 4.83:1 | `css/discovery.css:1282` .airport-disclosure<br>`css/discovery.css:1308` .info-nao-verificada<br>`css/discovery.css:1323` .data-freshness |
| `#f5f5f5` | fora da paleta | 4 | fundo (2); variável; fundo · compartilhar |  | `css/discovery.css:17` :root<br>`css/discovery.css:30` body<br>`css/discovery.css:376` .smart-search-box |
| `#efefef` | fora da paleta | 4 | fundo (2); borda · selecionado; borda |  | `css/discovery.css:122` .city-search-clear<br>`css/discovery.css:288` .active-city-bar<br>`css/discovery.css:366` .filters-section |
| `#ff9a47` | fora da paleta | 3 | variável; fundo · header/topo; fundo · botão |  | `css/discovery.css:11` :root<br>`css/discovery.css:42` .discovery-hero<br>`css/discovery.css:1020` .cta-button |
| `#f44336` | fora da paleta | 3 | variável; texto · variação; texto · preço, variação | 3.68:1 ⚠ | `css/discovery.css:14` :root<br>`css/discovery.css:580` .stat-variation.up<br>`css/discovery.css:982` .dest-price-variation.up |
| `#fff3e8` | fora da paleta | 3 | fundo · hover; fundo · Tripinha; fundo · Tripinha, card |  | `css/discovery.css:169` .city-suggestion-item:hover<br>`css/discovery.css:341` .tripinha-insight-bar<br>`css/discovery.css:675` .tripinha-pick-card |
| `#4b5563` | fora da paleta | 3 | texto (2); texto · selo/chip, dica/info | 7.56:1 | `css/discovery.css:1287` .airport-disclosure .ad-trecho<br>`css/discovery.css:1318` .info-nao-verificada-tag<br>`css/discovery.css:1347` .nao-recomendados-summary |
| `#aaaaaa` | fora da paleta | 2 | texto · formulário (2) | 2.32:1 ⚠ | `css/discovery.css:112` #city-search-input::placeholder<br>`css/discovery.css:403` #smart-search-input::placeholder |
| `#e8e8e8` | fora da paleta | 2 | borda · formulário; borda · compartilhar |  | `css/discovery.css:217` .origin-selector<br>`css/discovery.css:1125` .share-preview |
| `#fff8f0` | fora da paleta | 2 | fundo · Tripinha; fundo · Tripinha, card |  | `css/discovery.css:341` .tripinha-insight-bar<br>`css/discovery.css:675` .tripinha-pick-card |
| `#c8e6c9` | fora da paleta | 2 | borda · variação, card (2) |  | `css/discovery.css:584` .stat-card-drop<br>`css/discovery.css:628` .queda-card |
| `#e5e7eb` | fora da paleta hoje; vira --cor-borda | 2 | borda; fundo |  | `css/discovery.css:1336` .nao-recomendados-details<br>`css/discovery.css:1362` .nao-recomendados-count |
| `#92400e` | fora da paleta | 2 | texto · erro/aviso; texto · selo/chip | 7.09:1 | `css/discovery.css:1382` .nao-recomendado-motivo, .dest-aviso-viabilidade<br>`css/discovery.css:1393` .dest-nao-recomendado-tag |
| `#fef3c7` | fora da paleta | 2 | fundo · erro/aviso; fundo · selo/chip |  | `css/discovery.css:1383` .nao-recomendado-motivo, .dest-aviso-viabilidade<br>`css/discovery.css:1394` .dest-nao-recomendado-tag |
| `#f0f0f0` | fora da paleta | 1 | borda |  | `css/discovery.css:204` .suggestion-manual |
| `#e8f5e9` | fora da paleta | 1 | fundo · selo/chip |  | `css/discovery.css:317` .badge-auto |
| `#fff3e0` | fora da paleta | 1 | fundo · selo/chip |  | `css/discovery.css:322` .badge-live |
| `#f5e0ca` | fora da paleta | 1 | borda · Tripinha |  | `css/discovery.css:342` .tripinha-insight-bar |
| `#008cc0` | fora da paleta | 1 | fundo · botão, hover |  | `css/discovery.css:422` .smart-search-btn:hover |
| `#cccccc` | fora da paleta | 1 | fundo · hover |  | `css/discovery.css:439` .smart-search-clear:hover |
| `#e8f6ff` | fora da paleta | 1 | fundo |  | `css/discovery.css:456` .search-feedback |
| `#0077a8` | fora da paleta hoje; vira --cor-link | 1 | texto | 5.00:1 | `css/discovery.css:459` .search-feedback |
| `#dddddd` | fora da paleta | 1 | fundo |  | `css/discovery.css:497` .filter-separator |
| `#f4fbf4` | fora da paleta | 1 | fundo · variação, card |  | `css/discovery.css:584` .stat-card-drop |
| `#f5d5b8` | fora da paleta | 1 | borda · Tripinha, card |  | `css/discovery.css:676` .tripinha-pick-card |
| `#f0f7ff` | fora da paleta | 1 | fundo · selo/chip |  | `css/discovery.css:949` .dest-tag |
| `#25d366` | fora da paleta | 1 | fundo · botão, compartilhar |  | `css/discovery.css:1109` .share-btn.whatsapp |
| `#0088cc` | fora da paleta | 1 | fundo · botão, compartilhar |  | `css/discovery.css:1110` .share-btn.telegram |
| `#000000` | fora da paleta | 1 | fundo · botão, compartilhar |  | `css/discovery.css:1111` .share-btn.twitter |
| `#6b6b6b` | fora da paleta | 1 | texto | 5.33:1 | `css/discovery.css:1255` .dest-via-aeroporto |
| `#7a3c0d` | fora da paleta | 1 | texto · compartilhar | 8.47:1 | `css/discovery.css:1292` .airport-disclosure .ad-compartilhado, .airport-disclosure . |
| `#f3f4f6` | fora da paleta | 1 | fundo · selo/chip, dica/info |  | `css/discovery.css:1312` .info-nao-verificada-tag |
| `#d1d5db` | fora da paleta | 1 | borda · selo/chip, dica/info |  | `css/discovery.css:1313` .info-nao-verificada-tag |
| `#fafafa` | fora da paleta | 1 | fundo |  | `css/discovery.css:1338` .nao-recomendados-details |
| `#374151` | fora da paleta | 1 | texto | 10.31:1 | `css/discovery.css:1366` .nao-recomendados-count |
| `#fcd34d` | fora da paleta | 1 | borda · selo/chip |  | `css/discovery.css:1395` .dest-nao-recomendado-tag |
| `#333333` | fora da paleta | 1 | fundo |  | `js/discovery-page.js:1599` toast.style.cssText = 'position:fixed;bottom:80px;left:50%;t |

### roteiro-viagem

Arquivos: `public/roteiro-viagem.html`, `public/assets/css/roteiro-viagem.css`, `public/assets/js/roteiro-viagem.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#00a3e0` | marca (azul) | 38 | texto (3); borda · botão (3); texto · botão (3); fundo · botão (3); fundo · header/topo (2) | 2.87:1 ⚠ | `roteiro-viagem.html:8` <meta name="theme-color" content="#00A3E0"><br>`css/roteiro-viagem.css:9` :root<br>`css/roteiro-viagem.css:50` .hero-section |
| `#ffffff` | marca (branco) | 32 | fundo (5); texto · botão (4); fundo · botão (3); fundo · formulário (2); fundo · card (2) |  | `css/roteiro-viagem.css:13` :root<br>`css/roteiro-viagem.css:84` .hero-section h1<br>`css/roteiro-viagem.css:112` .roteiro-form |
| `#21272a` | marca (cinza escuro) | 15 | texto (3); texto · selo/chip (2); texto · botão (2); texto · formulário (2); texto · título (2) | 15.13:1 | `css/roteiro-viagem.css:10` :root<br>`css/roteiro-viagem.css:35` body<br>`css/roteiro-viagem.css:127` .form-group label |
| `#e87722` | marca (laranja) | 12 | texto (2); texto · selo/chip (2); fundo (2); fundo · selo/chip (2); variável | 2.96:1 ⚠ | `css/roteiro-viagem.css:8` :root<br>`css/roteiro-viagem.css:524` .observacoes-briefing<br>`css/roteiro-viagem.css:571` .observacoes-textarea:focus |
| `rgba(0,163,224,0.06)` | azul com transparência | 5 | fundo (2); fundo · botão, hover; fundo · selo/chip; fundo · Tripinha |  | `css/roteiro-viagem.css:282` .btn-adicionar-destino:hover<br>`css/roteiro-viagem.css:752` .rota-visual<br>`css/roteiro-viagem.css:799` .roteiro-resumo-texto |
| `rgba(0,163,224,0.08)` | azul com transparência | 3 | fundo · selo/chip (2); fundo · header/topo, card |  | `css/roteiro-viagem.css:203` .destino-card-header<br>`css/roteiro-viagem.css:873` .transicao-badge<br>`css/roteiro-viagem.css:997` .periodo-label |
| `rgba(232,119,34,0.08)` | laranja com transparência | 3 | fundo · selo/chip (2); fundo · selecionado, dica/info |  | `css/roteiro-viagem.css:598` .observacoes-badge<br>`css/roteiro-viagem.css:873` .transicao-badge<br>`css/roteiro-viagem.css:1089` .atividade-dica |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 2 | sombra; fundo · botão, selecionado, formulário |  | `css/roteiro-viagem.css:18` :root<br>`css/roteiro-viagem.css:381` .multi-select .btn-option.active::after |
| `rgba(0,163,224,0.1)` | azul com transparência | 2 | fundo · formulário; borda · formulário |  | `css/roteiro-viagem.css:623` .flatpickr-day.inRange<br>`css/roteiro-viagem.css:624` .flatpickr-day.inRange |
| `rgba(0,163,224,0.3)` | azul com transparência | 2 | borda; sombra · selo/chip |  | `css/roteiro-viagem.css:764` .rota-cidade<br>`css/roteiro-viagem.css:863` .destino-separator-badge.retorno |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `css/roteiro-viagem.css:17` :root |
| `rgba(255,255,255,0.08)` | branco com transparência | 1 | fundo · header/topo |  | `css/roteiro-viagem.css:64` .hero-section::before |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 1 | filter · header/topo |  | `css/roteiro-viagem.css:77` .hero-avatar |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | texto · header/topo |  | `css/roteiro-viagem.css:90` .hero-section p |
| `rgba(0,163,224,0.12)` | azul com transparência | 1 | sombra · formulário, foco |  | `css/roteiro-viagem.css:156` .text-input:focus, .time-input:focus |
| `rgba(0,163,224,0.03)` | azul com transparência | 1 | fundo · header/topo, card |  | `css/roteiro-viagem.css:203` .destino-card-header |
| `rgba(255,255,255,0.85)` | branco com transparência | 1 | texto · botão, selecionado |  | `css/roteiro-viagem.css:357` .btn-option.active small |
| `rgba(232,119,34,0.12)` | laranja com transparência | 1 | sombra · formulário, foco |  | `css/roteiro-viagem.css:572` .observacoes-textarea:focus |
| `rgba(232,119,34,0.2)` | laranja com transparência | 1 | borda · selo/chip |  | `css/roteiro-viagem.css:599` .observacoes-badge |
| `rgba(232,119,34,0.3)` | laranja com transparência | 1 | sombra · selo/chip |  | `css/roteiro-viagem.css:853` .destino-separator-badge |
| `rgba(0,163,224,0.15)` | azul com transparência | 1 | borda · selo/chip |  | `css/roteiro-viagem.css:890` .clima-badge |
| `rgba(232,119,34,0.15)` | laranja com transparência | 1 | borda · selecionado, dica/info |  | `css/roteiro-viagem.css:1092` .atividade-dica |
| `#e0e0e0` | fora da paleta | 11 | borda · formulário (2); borda · botão (2); variável; borda · card; borda · header/topo, card |  | `css/roteiro-viagem.css:12` :root<br>`css/roteiro-viagem.css:144` .text-input, .time-input<br>`css/roteiro-viagem.css:185` .destino-card |
| `#555555` | fora da paleta | 9 | texto (2); texto · selo/chip (2); texto · selo/chip, formulário; texto · selo/chip, card; texto · selecionado | 7.46:1 | `css/roteiro-viagem.css:168` .time-field label<br>`css/roteiro-viagem.css:255` .destino-card-body .form-group label<br>`css/roteiro-viagem.css:532` .briefing-item |
| `#f5f5f5` | fora da paleta | 7 | fundo (3); variável; fundo · formulário; fundo · selecionado, card; fundo · botão |  | `css/roteiro-viagem.css:11` :root<br>`css/roteiro-viagem.css:34` body<br>`css/roteiro-viagem.css:403` .familia-item |
| `degradê` | degradê (ver seção 5) | 7 | fundo (3); fundo · selo/chip (2); fundo · header/topo; fundo · header/topo, card |  | `css/roteiro-viagem.css:50` .hero-section<br>`css/roteiro-viagem.css:203` .destino-card-header<br>`css/roteiro-viagem.css:698` .progress-fill |
| `#0090c7` | fora da paleta | 5 | fundo · botão, hover (3); borda · botão, hover; fundo · selo/chip |  | `css/roteiro-viagem.css:283` .btn-adicionar-destino:hover<br>`css/roteiro-viagem.css:452` .btn-number-sm:hover<br>`css/roteiro-viagem.css:493` .btn-number:hover |
| `#e53935` | fora da paleta | 4 | variável; texto · card, hover; texto; fundo · selo/chip | 4.23:1 ⚠ | `css/roteiro-viagem.css:22` :root<br>`css/roteiro-viagem.css:245` .destino-card-remove:hover<br>`css/roteiro-viagem.css:589` .observacoes-counter.at-limit |
| `#666666` | fora da paleta | 4 | texto · dica/info; texto; texto · compartilhar; texto · rodapé | 5.74:1 | `css/roteiro-viagem.css:133` .hint<br>`css/roteiro-viagem.css:705` #loading-message<br>`css/roteiro-viagem.css:1154` .compartilhar-section p |
| `#888888` | fora da paleta | 3 | texto · botão; texto · selo/chip; texto · header/topo, título | 3.54:1 ⚠ | `css/roteiro-viagem.css:336` .btn-option small<br>`css/roteiro-viagem.css:426` .familia-label small<br>`css/roteiro-viagem.css:822` .roteiro-header .subtitulo |
| `#43a047` | fora da paleta | 2 | variável; fundo · selo/chip |  | `css/roteiro-viagem.css:20` :root<br>`css/roteiro-viagem.css:1054` .tag-familia |
| `#7e57c2` | fora da paleta | 2 | variável; fundo · selo/chip |  | `css/roteiro-viagem.css:21` :root<br>`css/roteiro-viagem.css:1057` .tag-compras |
| `#00897b` | fora da paleta | 2 | variável; fundo · selo/chip |  | `css/roteiro-viagem.css:23` :root<br>`css/roteiro-viagem.css:1058` .tag-relaxante |
| `#999999` | fora da paleta | 2 | texto · card; texto | 2.85:1 ⚠ | `css/roteiro-viagem.css:236` .destino-card-remove<br>`css/roteiro-viagem.css:578` .observacoes-counter |
| `#444444` | fora da paleta | 2 | texto; texto · Tripinha | 9.74:1 | `css/roteiro-viagem.css:796` .roteiro-resumo-texto<br>`css/roteiro-viagem.css:970` .dia-resumo-tripinha p |
| `#6b7280` | fora da paleta hoje; vira --cor-texto-secundario / --cor-alta | 2 | texto · selecionado (2) | 4.83:1 | `css/roteiro-viagem.css:1336` .atividade-validacao<br>`css/roteiro-viagem.css:1341` .atividade-validacao.local-nao-verificado |
| `#33b5e5` | fora da paleta | 1 | fundo · header/topo |  | `css/roteiro-viagem.css:50` .hero-section |
| `rgba(229,57,53,0.1)` | fora da paleta | 1 | fundo · card, hover |  | `css/roteiro-viagem.css:244` .destino-card-remove:hover |
| `#f0faff` | fora da paleta | 1 | fundo · botão, hover |  | `css/roteiro-viagem.css:341` .btn-option:hover |
| `#aaaaaa` | fora da paleta | 1 | texto · formulário | 2.32:1 ⚠ | `css/roteiro-viagem.css:564` .observacoes-textarea::placeholder |
| `#5d4037` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1055` .tag-historico |
| `#f57c00` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1056` .tag-gastronomico |
| `#1565c0` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1060` .tag-cultural |
| `#2e7d32` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1061` .tag-gratuito |
| `#6a1b9a` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1062` .tag-noturna |
| `#33691e` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1063` .tag-natureza |
| `#c62828` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1064` .tag-romantico |
| `#757575` | fora da paleta | 1 | fundo · selo/chip |  | `css/roteiro-viagem.css:1065` .tag-default |
| `#777777` | fora da paleta | 1 | texto · selecionado | 4.48:1 ⚠ | `css/roteiro-viagem.css:1074` .atividade-meta |
| `#25d366` | fora da paleta | 1 | fundo · botão |  | `css/roteiro-viagem.css:1181` .btn-whatsapp |
| `#1da851` | fora da paleta | 1 | fundo · botão, hover |  | `css/roteiro-viagem.css:1186` .btn-whatsapp:hover |
| `#1d7a4c` | fora da paleta | 1 | texto | 5.33:1 | `css/roteiro-viagem.css:1302` .restricoes-aplicadas |
| `#f4f4f4` | fora da paleta | 1 | fundo · erro/aviso |  | `css/roteiro-viagem.css:1312` .aviso-locais |
| `#7a3c0d` | fora da paleta | 1 | texto | 8.47:1 | `css/roteiro-viagem.css:1319` .meta-confirmar |
| `#15803d` | fora da paleta hoje; vira --cor-queda | 1 | texto · selecionado | 5.02:1 | `css/roteiro-viagem.css:1339` .atividade-validacao.local-verificado |
| `#a16207` | fora da paleta | 1 | texto · selecionado | 4.92:1 | `css/roteiro-viagem.css:1340` .atividade-validacao.local-parcial |
| `#d1d5db` | fora da paleta | 1 | borda · selecionado |  | `css/roteiro-viagem.css:1344` .atividade-generica |
| `#fafafa` | fora da paleta | 1 | fundo · selecionado |  | `css/roteiro-viagem.css:1345` .atividade-generica |
| `#92400e` | fora da paleta | 1 | texto | 7.09:1 | `css/roteiro-viagem.css:1349` .meta-confirmar |

### quemsomos

Arquivos: `public/quemsomos.html` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 12 | texto (2); fundo · header/topo; texto · título; borda · card; borda · card, hover | 2.96:1 ⚠ | `quemsomos.html:19` <meta name="theme-color" content="#E87722"><br>`quemsomos.html:56` .header<br>`quemsomos.html:178` .intro-section h2 |
| `#ffffff` | marca (branco) | 8 | fundo (2); fundo · card (2); texto · header/topo; texto · botão; fundo · Tripinha |  | `quemsomos.html:49` .container<br>`quemsomos.html:57` .header<br>`quemsomos.html:125` .back-button |
| `#00a3e0` | marca (azul) | 6 | fundo · header/topo; texto · título; borda · card, hover; fundo · Tripinha; fundo · rodapé | 2.87:1 ⚠ | `quemsomos.html:56` .header<br>`quemsomos.html:206` .what-we-do h3<br>`quemsomos.html:231` .feature-card:hover |
| `#21272a` | marca (cinza escuro) | 3 | texto; texto · título, card; texto · Tripinha | 15.13:1 | `quemsomos.html:38` body<br>`quemsomos.html:242` .feature-card .title<br>`quemsomos.html:365` .tripinha-section p |
| `rgba(255,255,255,0.05)` | branco com transparência | 3 |  · header/topo (2); fundo · header/topo |  | `quemsomos.html:71` .header::before<br>`quemsomos.html:75` .header::before<br>`quemsomos.html:76` .header::before |
| `rgba(255,255,255,0.3)` | branco com transparência | 3 | fundo · botão, hover; borda · botão, rodapé; fundo · botão, rodapé, hover |  | `quemsomos.html:134` .back-button:hover<br>`quemsomos.html:430` .footer-button<br>`quemsomos.html:445` .footer-button:hover |
| `rgba(232,119,34,0.2)` | laranja com transparência | 3 | borda; filter · Tripinha; filter · variação |  | `quemsomos.html:161` .intro-section<br>`quemsomos.html:327` .tripinha-logo<br>`quemsomos.html:733` this.style.filter = 'drop-shadow(0 4px 12px rgba(232, 119, 3 |
| `rgba(232,119,34,0.15)` | laranja com transparência | 3 | sombra · card, hover (2); sombra · Tripinha |  | `quemsomos.html:230` .feature-card:hover<br>`quemsomos.html:267` .stat-card:hover<br>`quemsomos.html:295` .tripinha-section |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 2 | sombra; sombra · header/topo, título |  | `quemsomos.html:51` .container<br>`quemsomos.html:96` .header h1 |
| `rgba(255,255,255,0.2)` | branco com transparência | 2 | fundo · botão; fundo · botão, rodapé |  | `quemsomos.html:123` .back-button<br>`quemsomos.html:429` .footer-button |
| `rgba(232,119,34,0.08)` | laranja com transparência | 1 | fundo |  | `quemsomos.html:157` .intro-section |
| `rgba(0,163,224,0.08)` | azul com transparência | 1 | fundo |  | `quemsomos.html:157` .intro-section |
| `rgba(0,0,0,0.08)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `quemsomos.html:199` .what-we-do |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 1 | sombra · rodapé |  | `quemsomos.html:424` .footer |
| `rgba(255,255,255,0.5)` | branco com transparência | 1 | borda · botão, rodapé, hover |  | `quemsomos.html:446` .footer-button:hover |
| `rgba(0,0,0,0.2)` | preto com transparência (sombra/overlay) | 1 | sombra |  | `quemsomos.html:714` setTimeout(() => |
| `rgba(232,119,34,0.4)` | laranja com transparência | 1 | filter · variação |  | `quemsomos.html:729` this.style.filter = 'drop-shadow(0 8px 20px rgba(232, 119, 3 |
| `degradê` | degradê (ver seção 5) | 9 | fundo · header/topo (2); fundo (2); fundo · card (2); fundo · Tripinha (2); fundo · rodapé |  | `quemsomos.html:56` .header<br>`quemsomos.html:71` .header::before<br>`quemsomos.html:157` .intro-section |
| `#e0e0e0` | fora da paleta | 2 | borda; borda · card |  | `quemsomos.html:200` .what-we-do<br>`quemsomos.html:260` .stat-card |
| `#f9f9f9` | fora da paleta | 2 | fundo · card (2) |  | `quemsomos.html:220` .feature-card<br>`quemsomos.html:256` .stat-card |
| `#f5f5f5` | fora da paleta | 1 | fundo |  | `quemsomos.html:37` body |
| `#666666` | fora da paleta | 1 | texto · selo/chip, card | 5.74:1 | `quemsomos.html:281` .stat-card .label |
| `#f8f9fa` | fora da paleta | 1 | fundo · Tripinha |  | `quemsomos.html:287` .tripinha-section |

### perguntasfrequentes

Arquivos: `public/perguntasfrequentes.html` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 12 | texto (4); fundo · header/topo; texto · título; borda · hover; texto · link | 2.96:1 ⚠ | `perguntasfrequentes.html:20` <meta name="theme-color" content="#E87722"><br>`perguntasfrequentes.html:53` .header<br>`perguntasfrequentes.html:164` .intro-section h2 |
| `#ffffff` | marca (branco) | 8 | fundo (3); texto · header/topo; texto · botão; texto; texto · link |  | `perguntasfrequentes.html:46` .container<br>`perguntasfrequentes.html:54` .header<br>`perguntasfrequentes.html:122` .back-button |
| `#00a3e0` | marca (azul) | 5 | fundo · header/topo; texto · título; borda · título; fundo; fundo · rodapé | 2.87:1 ⚠ | `perguntasfrequentes.html:53` .header<br>`perguntasfrequentes.html:189` .category-title<br>`perguntasfrequentes.html:195` .category-title |
| `#21272a` | marca (cinza escuro) | 3 | texto (2); texto · formulário | 15.13:1 | `perguntasfrequentes.html:39` body<br>`perguntasfrequentes.html:239` .faq-question-text<br>`perguntasfrequentes.html:375` .search-input |
| `rgba(255,255,255,0.3)` | branco com transparência | 5 | fundo · botão, hover; borda · link; fundo · link, hover; borda · botão, rodapé; fundo · botão, rodapé, hover |  | `perguntasfrequentes.html:131` .back-button:hover<br>`perguntasfrequentes.html:345` .contact-section a<br>`perguntasfrequentes.html:349` .contact-section a:hover |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 3 | sombra (2); sombra · header/topo, título |  | `perguntasfrequentes.html:48` .container<br>`perguntasfrequentes.html:93` .header h1<br>`perguntasfrequentes.html:854` setTimeout(() => |
| `rgba(255,255,255,0.05)` | branco com transparência | 3 |  · header/topo (2); fundo · header/topo |  | `perguntasfrequentes.html:68` .header::before<br>`perguntasfrequentes.html:72` .header::before<br>`perguntasfrequentes.html:73` .header::before |
| `rgba(255,255,255,0.2)` | branco com transparência | 3 | fundo · botão; fundo · link; fundo · botão, rodapé |  | `perguntasfrequentes.html:120` .back-button<br>`perguntasfrequentes.html:340` .contact-section a<br>`perguntasfrequentes.html:402` .footer-button |
| `rgba(232,119,34,0.2)` | laranja com transparência | 3 | borda; sombra; fundo |  | `perguntasfrequentes.html:146` .intro-section<br>`perguntasfrequentes.html:463` .faq-item.highlight<br>`perguntasfrequentes.html:467` .search-highlight |
| `rgba(0,0,0,0.04)` | preto com transparência (sombra/overlay) | 2 | sombra (2) |  | `perguntasfrequentes.html:209` .faq-item<br>`perguntasfrequentes.html:361` .search-box |
| `rgba(232,119,34,0.1)` | laranja com transparência | 2 | sombra · hover; borda |  | `perguntasfrequentes.html:213` .faq-item:hover<br>`perguntasfrequentes.html:265` .faq-item.open .faq-answer |
| `rgba(255,255,255,0.5)` | branco com transparência | 2 | borda · link, hover; borda · botão, rodapé, hover |  | `perguntasfrequentes.html:350` .contact-section a:hover<br>`perguntasfrequentes.html:419` .footer-button:hover |
| `rgba(232,119,34,0.08)` | laranja com transparência | 1 | fundo |  | `perguntasfrequentes.html:142` .intro-section |
| `rgba(0,163,224,0.08)` | azul com transparência | 1 | fundo |  | `perguntasfrequentes.html:142` .intro-section |
| `rgba(0,163,224,0.1)` | azul com transparência | 1 | fundo · título |  | `perguntasfrequentes.html:193` .category-title |
| `rgba(0,163,224,0.05)` | azul com transparência | 1 | fundo · título |  | `perguntasfrequentes.html:193` .category-title |
| `rgba(232,119,34,0.05)` | laranja com transparência | 1 | fundo · hover |  | `perguntasfrequentes.html:228` .faq-question:hover |
| `rgba(255,255,255,0.1)` | branco com transparência | 1 | fundo |  | `perguntasfrequentes.html:304` .contact-section::before |
| `rgba(0,0,0,0.15)` | preto com transparência (sombra/overlay) | 1 | sombra · rodapé |  | `perguntasfrequentes.html:398` .footer |
| `rgba(255,255,255,0.9)` | branco com transparência | 1 | fundo |  | `perguntasfrequentes.html:846` setTimeout(() => |
| `degradê` | degradê (ver seção 5) | 7 | fundo (3); fundo · header/topo (2); fundo · título; fundo · rodapé |  | `perguntasfrequentes.html:53` .header<br>`perguntasfrequentes.html:68` .header::before<br>`perguntasfrequentes.html:142` .intro-section |
| `#e0e0e0` | fora da paleta | 2 | borda (2) |  | `perguntasfrequentes.html:204` .faq-item<br>`perguntasfrequentes.html:357` .search-box |
| `#f5f5f5` | fora da paleta | 1 | fundo |  | `perguntasfrequentes.html:38` body |
| `#666666` | fora da paleta | 1 | texto | 5.74:1 | `perguntasfrequentes.html:175` .intro-section p |
| `rgba(248,249,250,0.8)` | fora da paleta | 1 | fundo |  | `perguntasfrequentes.html:259` .faq-answer |
| `#555555` | fora da paleta | 1 | texto | 7.46:1 | `perguntasfrequentes.html:271` .faq-answer p |
| `#999999` | fora da paleta | 1 | texto · formulário | 2.85:1 ⚠ | `perguntasfrequentes.html:379` .search-input::placeholder |

### termos

Arquivos: `public/termos.html` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 8 | texto · título (2); texto; fundo · header/topo; borda; fundo | 2.96:1 ⚠ | `termos.html:19` <meta name="theme-color" content="#E87722"><br>`termos.html:52` .header<br>`termos.html:119` .intro |
| `#ffffff` | marca (branco) | 8 | texto · botão (2); fundo; texto · header/topo; texto; texto · link |  | `termos.html:45` .container<br>`termos.html:53` .header<br>`termos.html:87` .back-button |
| `#00a3e0` | marca (azul) | 8 | fundo · header/topo; texto · título; texto · título, dica/info; fundo; borda | 2.87:1 ⚠ | `termos.html:52` .header<br>`termos.html:145` .section h3<br>`termos.html:200` .highlight-box.info .title |
| `#21272a` | marca (cinza escuro) | 1 | texto | 15.13:1 | `termos.html:38` body |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 2 | sombra; sombra · rodapé |  | `termos.html:47` .container<br>`termos.html:295` .footer |
| `rgba(255,255,255,0.2)` | branco com transparência | 2 | fundo · botão; fundo · link |  | `termos.html:85` .back-button<br>`termos.html:223` .contact-section a |
| `rgba(255,255,255,0.3)` | branco com transparência | 2 | fundo · botão, hover; fundo · link, hover |  | `termos.html:95` .back-button:hover<br>`termos.html:232` .contact-section a:hover |
| `rgba(232,119,34,0.1)` | laranja com transparência | 1 | fundo |  | `termos.html:115` .intro |
| `rgba(0,163,224,0.1)` | azul com transparência | 1 | fundo |  | `termos.html:115` .intro |
| `degradê` | degradê (ver seção 5) | 3 | fundo (2); fundo · header/topo |  | `termos.html:52` .header<br>`termos.html:115` .intro<br>`termos.html:205` .contact-section |
| `#f5f5f5` | fora da paleta | 2 | fundo (2) |  | `termos.html:37` body<br>`termos.html:105` .last-updated |
| `#666666` | fora da paleta | 1 | texto | 5.74:1 | `termos.html:109` .last-updated |
| `#fff3e0` | fora da paleta | 1 | fundo |  | `termos.html:169` .highlight-box |
| `#ffe0b2` | fora da paleta | 1 | borda |  | `termos.html:170` .highlight-box |
| `#ffebee` | fora da paleta | 1 | fundo |  | `termos.html:177` .highlight-box.important |
| `#ffcdd2` | fora da paleta | 1 | borda |  | `termos.html:178` .highlight-box.important |
| `#e3f2fd` | fora da paleta | 1 | fundo · dica/info |  | `termos.html:182` .highlight-box.info |
| `#bbdefb` | fora da paleta | 1 | borda · dica/info |  | `termos.html:183` .highlight-box.info |
| `#d32f2f` | fora da paleta | 1 | texto · título | 4.98:1 | `termos.html:196` .highlight-box.important .title |
| `#f9f9f9` | fora da paleta | 1 | fundo |  | `termos.html:244` .commitment-item |
| `#fff8e1` | fora da paleta | 1 | fundo |  | `termos.html:268` .responsibility-item |
| `#ffc107` | fora da paleta | 1 | borda |  | `termos.html:271` .responsibility-item |
| `#e0e0e0` | fora da paleta | 1 | borda · rodapé |  | `termos.html:292` .footer |
| `#d16a1a` | fora da paleta | 1 | fundo · botão, hover |  | `termos.html:332` .btn-primary:hover |

### privacidade

Arquivos: `public/privacidade.html` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#e87722` | marca (laranja) | 9 | texto · título (2); texto; fundo · header/topo; borda; fundo | 2.96:1 ⚠ | `privacidade.html:19` <meta name="theme-color" content="#E87722"><br>`privacidade.html:52` .header<br>`privacidade.html:119` .intro |
| `#ffffff` | marca (branco) | 8 | texto · botão (2); fundo; texto · header/topo; texto; texto · link |  | `privacidade.html:45` .container<br>`privacidade.html:53` .header<br>`privacidade.html:87` .back-button |
| `#00a3e0` | marca (azul) | 8 | texto · título (2); fundo · header/topo; fundo; borda; texto · botão | 2.87:1 ⚠ | `privacidade.html:52` .header<br>`privacidade.html:145` .section h3<br>`privacidade.html:191` .highlight-box.important .title |
| `#21272a` | marca (cinza escuro) | 1 | texto | 15.13:1 | `privacidade.html:38` body |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 2 | sombra; sombra · rodapé |  | `privacidade.html:47` .container<br>`privacidade.html:258` .footer |
| `rgba(255,255,255,0.2)` | branco com transparência | 2 | fundo · botão; fundo · link |  | `privacidade.html:85` .back-button<br>`privacidade.html:214` .contact-section a |
| `rgba(255,255,255,0.3)` | branco com transparência | 2 | fundo · botão, hover; fundo · link, hover |  | `privacidade.html:95` .back-button:hover<br>`privacidade.html:223` .contact-section a:hover |
| `rgba(232,119,34,0.1)` | laranja com transparência | 1 | fundo |  | `privacidade.html:115` .intro |
| `rgba(0,163,224,0.1)` | azul com transparência | 1 | fundo |  | `privacidade.html:115` .intro |
| `degradê` | degradê (ver seção 5) | 3 | fundo (2); fundo · header/topo |  | `privacidade.html:52` .header<br>`privacidade.html:115` .intro<br>`privacidade.html:196` .contact-section |
| `#f5f5f5` | fora da paleta | 2 | fundo (2) |  | `privacidade.html:37` body<br>`privacidade.html:105` .last-updated |
| `#666666` | fora da paleta | 1 | texto | 5.74:1 | `privacidade.html:109` .last-updated |
| `#fff3e0` | fora da paleta | 1 | fundo |  | `privacidade.html:169` .highlight-box |
| `#ffe0b2` | fora da paleta | 1 | borda |  | `privacidade.html:170` .highlight-box |
| `#e3f2fd` | fora da paleta | 1 | fundo |  | `privacidade.html:177` .highlight-box.important |
| `#bbdefb` | fora da paleta | 1 | borda |  | `privacidade.html:178` .highlight-box.important |
| `#f9f9f9` | fora da paleta | 1 | fundo |  | `privacidade.html:235` .right-item |
| `#e0e0e0` | fora da paleta | 1 | borda · rodapé |  | `privacidade.html:255` .footer |
| `#d16a1a` | fora da paleta | 1 | fundo · botão, hover |  | `privacidade.html:295` .btn-primary:hover |

### cookies

Arquivos: `public/cookies.html` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#ffffff` | marca (branco) | 10 | fundo (3); texto · botão (2); texto · header/topo; texto; texto · link |  | `cookies.html:45` .container<br>`cookies.html:53` .header<br>`cookies.html:87` .back-button |
| `#e87722` | marca (laranja) | 8 | texto · título (2); texto; fundo · header/topo; borda; borda · hover | 2.96:1 ⚠ | `cookies.html:19` <meta name="theme-color" content="#E87722"><br>`cookies.html:52` .header<br>`cookies.html:119` .intro |
| `#00a3e0` | marca (azul) | 8 | texto · título (2); fundo · header/topo; fundo; texto · botão; borda · botão | 2.87:1 ⚠ | `cookies.html:52` .header<br>`cookies.html:149` .section h3<br>`cookies.html:268` .highlight-box.important .title |
| `#21272a` | marca (cinza escuro) | 4 | texto (2); texto · título; style · header/topo, título | 15.13:1 | `cookies.html:38` body<br>`cookies.html:235` .cookie-type-title<br>`cookies.html:304` .browser-name |
| `rgba(0,0,0,0.1)` | preto com transparência (sombra/overlay) | 2 | sombra; sombra · rodapé |  | `cookies.html:47` .container<br>`cookies.html:360` .footer |
| `rgba(255,255,255,0.2)` | branco com transparência | 2 | fundo · botão; fundo · link |  | `cookies.html:85` .back-button<br>`cookies.html:336` .contact-section a |
| `rgba(255,255,255,0.3)` | branco com transparência | 2 | fundo · botão, hover; fundo · link, hover |  | `cookies.html:95` .back-button:hover<br>`cookies.html:345` .contact-section a:hover |
| `rgba(232,119,34,0.1)` | laranja com transparência | 2 | fundo; sombra · hover |  | `cookies.html:115` .intro<br>`cookies.html:190` .cookie-type:hover |
| `rgba(0,163,224,0.1)` | azul com transparência | 1 | fundo |  | `cookies.html:115` .intro |
| `rgba(255,255,255,0.8)` | branco com transparência | 1 | fundo |  | `cookies.html:228` .cookie-type-icon |
| `degradê` | degradê (ver seção 5) | 7 | fundo (6); fundo · header/topo |  | `cookies.html:52` .header<br>`cookies.html:115` .intro<br>`cookies.html:195` .cookie-type.essential |
| `#666666` | fora da paleta | 3 | texto (3) | 5.74:1 | `cookies.html:109` .last-updated<br>`cookies.html:240` .cookie-type-description<br>`cookies.html:310` .browser-shortcut |
| `#e0e0e0` | fora da paleta | 3 | borda (2); borda · rodapé |  | `cookies.html:181` .cookie-type<br>`cookies.html:293` .browser-item<br>`cookies.html:357` .footer |
| `#f5f5f5` | fora da paleta | 2 | fundo (2) |  | `cookies.html:37` body<br>`cookies.html:105` .last-updated |
| `#4caf50` | fora da paleta | 1 | borda |  | `cookies.html:194` .cookie-type.essential |
| `rgba(76,175,80,0.05)` | fora da paleta | 1 | fundo |  | `cookies.html:195` .cookie-type.essential |
| `rgba(76,175,80,0.1)` | fora da paleta | 1 | fundo |  | `cookies.html:195` .cookie-type.essential |
| `#ff9800` | fora da paleta | 1 | borda |  | `cookies.html:199` .cookie-type.functional |
| `rgba(255,152,0,0.05)` | fora da paleta | 1 | fundo |  | `cookies.html:200` .cookie-type.functional |
| `rgba(255,152,0,0.1)` | fora da paleta | 1 | fundo |  | `cookies.html:200` .cookie-type.functional |
| `#2196f3` | fora da paleta | 1 | borda |  | `cookies.html:204` .cookie-type.analytics |
| `rgba(33,150,243,0.05)` | fora da paleta | 1 | fundo |  | `cookies.html:205` .cookie-type.analytics |
| `rgba(33,150,243,0.1)` | fora da paleta | 1 | fundo |  | `cookies.html:205` .cookie-type.analytics |
| `#9c27b0` | fora da paleta | 1 | borda |  | `cookies.html:209` .cookie-type.marketing |
| `rgba(156,39,176,0.05)` | fora da paleta | 1 | fundo |  | `cookies.html:210` .cookie-type.marketing |
| `rgba(156,39,176,0.1)` | fora da paleta | 1 | fundo |  | `cookies.html:210` .cookie-type.marketing |
| `#fff3e0` | fora da paleta | 1 | fundo |  | `cookies.html:246` .highlight-box |
| `#ffe0b2` | fora da paleta | 1 | borda |  | `cookies.html:247` .highlight-box |
| `#e3f2fd` | fora da paleta | 1 | fundo |  | `cookies.html:254` .highlight-box.important |
| `#bbdefb` | fora da paleta | 1 | borda |  | `cookies.html:255` .highlight-box.important |
| `#f9f9f9` | fora da paleta | 1 | fundo |  | `cookies.html:273` .browser-guide |
| `#f0f0f0` | fora da paleta | 1 | fundo |  | `cookies.html:311` .browser-shortcut |
| `#d16a1a` | fora da paleta | 1 | fundo · botão, hover |  | `cookies.html:398` .btn-primary:hover |

### componentes em JS usados em várias páginas (modal de login, aviso de rascunho, preferências, promo do Vai e Vem)

Arquivos: `public/assets/js/benetrip-login-modal.js`, `public/assets/js/benetrip-autosave.js`, `public/assets/js/benetrip-preferences.js`, `public/assets/js/benetrip-preferences-integration.js`, `public/assets/js/vai-e-vem-promo.js` (+ compartilhados)

| Cor | Situação | Usos | Função (contagem) | Texto sobre branco | Onde (exemplos) |
|---|---|---|---|---|---|
| `#21272a` | marca (cinza escuro) | 4 | dark; fundo; texto; texto · título | 15.13:1 | `js/benetrip-login-modal.js:31` const THEME =<br>`js/benetrip-autosave.js:515` toast.style.cssText = `position:fixed;bottom:24px;left:50%;t<br>`js/benetrip-preferences-integration.js:137` function _showPrefsBanner(prefs) |
| `#ffffff` | marca (branco) | 3 | white; fundo; fundo · botão |  | `js/benetrip-login-modal.js:32` const THEME =<br>`js/vai-e-vem-promo.js:20` .vev-promo<br>`js/vai-e-vem-promo.js:25` .vev-promo-cta |
| `#e87722` | marca (laranja) | 2 | variável JS; style · link |  | `js/benetrip-login-modal.js:27` const THEME =<br>`js/benetrip-preferences.js:321` <p style="font-size:0.8rem;">Faça sua primeira busca em <a h |
| `#00a3e0` | marca (azul) | 1 | variável JS |  | `js/benetrip-login-modal.js:29` const THEME = |
| `rgba(0,0,0,0.3)` | preto com transparência (sombra/overlay) | 2 | sombra; fundo |  | `js/benetrip-login-modal.js:372` .benetrip-modal-container<br>`js/benetrip-autosave.js:515` toast.style.cssText = `position:fixed;bottom:24px;left:50%;t |
| `rgba(0,163,224,0.08)` | azul com transparência | 2 | fundo · botão, hover; fundo |  | `js/benetrip-login-modal.js:590` .benetrip-btn-magic:hover<br>`js/benetrip-preferences-integration.js:127` function _showPrefsBanner(prefs) |
| `rgba(0,0,0,0.5)` | preto com transparência (sombra/overlay) | 1 | fundo |  | `js/benetrip-login-modal.js:352` .benetrip-modal-overlay |
| `rgba(0,163,224,0.1)` | azul com transparência | 1 | sombra · formulário, foco |  | `js/benetrip-login-modal.js:516` .benetrip-input-group input:focus |
| `rgba(0,163,224,0.06)` | azul com transparência | 1 | fundo · dica/info |  | `js/benetrip-login-modal.js:596` .benetrip-magic-info |
| `rgba(232,119,34,0.04)` | laranja com transparência | 1 | fundo · botão, hover |  | `js/benetrip-login-modal.js:649` .benetrip-option-btn:hover |
| `rgba(232,119,34,0.1)` | laranja com transparência | 1 | fundo · botão, selecionado, formulário |  | `js/benetrip-login-modal.js:653` .benetrip-option-btn.selected |
| `rgba(232,119,34,0.08)` | laranja com transparência | 1 | fundo |  | `js/benetrip-preferences-integration.js:127` function _showPrefsBanner(prefs) |
| `rgba(232,119,34,0.2)` | laranja com transparência | 1 | borda |  | `js/benetrip-preferences-integration.js:128` function _showPrefsBanner(prefs) |
| `#999999` | fora da paleta | 6 | texto (4); texto · botão; texto · rodapé | 2.85:1 ⚠ | `js/benetrip-login-modal.js:484` .benetrip-divider span<br>`js/benetrip-login-modal.js:527` .benetrip-password-toggle<br>`js/benetrip-login-modal.js:544` .benetrip-check-item |
| `#666666` | fora da paleta | 4 | texto (3); texto · título | 5.74:1 | `js/benetrip-login-modal.js:392` .benetrip-modal-close<br>`js/benetrip-login-modal.js:421` .benetrip-modal-subtitle<br>`js/benetrip-login-modal.js:627` .benetrip-onboarding-welcome p |
| `#e53935` | fora da paleta | 2 | error;  |  | `js/benetrip-login-modal.js:35` const THEME =<br>`js/benetrip-login-modal.js:1092` else |
| `#43a047` | fora da paleta | 2 | success;  |  | `js/benetrip-login-modal.js:36` const THEME =<br>`js/benetrip-login-modal.js:1092` else |
| `#4285f4` | fora da paleta | 2 | ícone/SVG (2) |  | `js/benetrip-login-modal.js:88` function _createModal()<br>`js/benetrip-login-modal.js:158` function _createModal() |
| `#34a853` | fora da paleta | 2 | ícone/SVG (2) |  | `js/benetrip-login-modal.js:89` function _createModal()<br>`js/benetrip-login-modal.js:159` function _createModal() |
| `#fbbc05` | fora da paleta | 2 | ícone/SVG (2) |  | `js/benetrip-login-modal.js:90` function _createModal()<br>`js/benetrip-login-modal.js:160` function _createModal() |
| `#ea4335` | fora da paleta | 2 | ícone/SVG (2) |  | `js/benetrip-login-modal.js:91` function _createModal()<br>`js/benetrip-login-modal.js:161` function _createModal() |
| `#9e9e9e` | fora da paleta | 2 | texto (2) | 2.68:1 ⚠ | `js/benetrip-preferences.js:318` <div style="text-align:center;padding:24px;color:#9E9E9E;"><br>`js/benetrip-preferences.js:406` <div class="prefs-updated" style="grid-column: 1 / -1; text- |
| `degradê` | degradê (ver seção 5) | 2 | fundo; fundo · botão |  | `js/benetrip-preferences-integration.js:127` function _showPrefsBanner(prefs)<br>`js/vai-e-vem-promo.js:25` .vev-promo-cta |
| `#db2777` | fora da paleta | 2 | fundo; fundo · botão |  | `js/vai-e-vem-promo.js:20` .vev-promo<br>`js/vai-e-vem-promo.js:25` .vev-promo-cta |
| `#d06a1d` | fora da paleta | 1 | variável JS |  | `js/benetrip-login-modal.js:28` const THEME = |
| `#008fc4` | fora da paleta | 1 | variável JS |  | `js/benetrip-login-modal.js:30` const THEME = |
| `#f5f5f5` | fora da paleta | 1 | lightgray |  | `js/benetrip-login-modal.js:33` const THEME = |
| `#e0e0e0` | fora da paleta | 1 | mediumgray |  | `js/benetrip-login-modal.js:34` const THEME = |
| `#ffebee` | fora da paleta | 1 | fundo · erro/aviso |  | `js/benetrip-login-modal.js:433` .benetrip-modal-message.error |
| `#ffcdd2` | fora da paleta | 1 | borda · erro/aviso |  | `js/benetrip-login-modal.js:435` .benetrip-modal-message.error |
| `#e8f5e9` | fora da paleta | 1 | fundo |  | `js/benetrip-login-modal.js:438` .benetrip-modal-message.success |
| `#c8e6c9` | fora da paleta | 1 | borda |  | `js/benetrip-login-modal.js:440` .benetrip-modal-message.success |
| `#e3f2fd` | fora da paleta | 1 | fundo · dica/info |  | `js/benetrip-login-modal.js:443` .benetrip-modal-message.info |
| `#1565c0` | fora da paleta | 1 | texto · dica/info | 5.75:1 | `js/benetrip-login-modal.js:444` .benetrip-modal-message.info |
| `#bbdefb` | fora da paleta | 1 | borda · dica/info |  | `js/benetrip-login-modal.js:445` .benetrip-modal-message.info |
| `#bbbbbb` | fora da paleta | 1 | borda · botão, hover |  | `js/benetrip-login-modal.js:467` .benetrip-btn-social:hover |
| `#aaaaaa` | fora da paleta | 1 | texto · formulário | 2.32:1 ⚠ | `js/benetrip-login-modal.js:518` .benetrip-input-group input::placeholder |
| `#555555` | fora da paleta | 1 | texto · dica/info | 7.46:1 | `js/benetrip-login-modal.js:602` .benetrip-magic-info p |
| `#ff9800` | fora da paleta | 1 |  |  | `js/benetrip-login-modal.js:1092` else |
| `#ffc107` | fora da paleta | 1 |  |  | `js/benetrip-login-modal.js:1092` else |
| `#8bc34a` | fora da paleta | 1 |  |  | `js/benetrip-login-modal.js:1092` else |
| `#fbcfe8` | fora da paleta | 1 | fundo |  | `js/vai-e-vem-promo.js:20` .vev-promo |
| `rgba(219,39,119,0.08)` | fora da paleta | 1 | fundo |  | `js/vai-e-vem-promo.js:20` .vev-promo |
| `#616161` | fora da paleta | 1 | texto | 6.19:1 | `js/vai-e-vem-promo.js:24` .vev-promo-text |
| `#f472b6` | fora da paleta | 1 | fundo · botão |  | `js/vai-e-vem-promo.js:25` .vev-promo-cta |
| `rgba(219,39,119,0.3)` | fora da paleta | 1 | fundo · botão |  | `js/vai-e-vem-promo.js:25` .vev-promo-cta |
| `rgba(219,39,119,0.4)` | fora da paleta | 1 | sombra · botão, hover |  | `js/vai-e-vem-promo.js:26` .vev-promo-cta:hover |

## 5. Todos os degradês

| Arquivo:linha | Seletor | Valor | Função |
|---|---|---|---|
| `css/descobrir-destinos.css:617` | .progress-fill | `linear-gradient(90deg, var(--orange-primary), var(--blue-secondary))` | fundo |
| `css/descobrir-destinos.css:657` | .top-destino | `linear-gradient(135deg, var(--orange-primary), #FF9A56)` | fundo |
| `css/descobrir-destinos.css:774` | .surpresa-card | `linear-gradient(135deg, var(--blue-secondary), #33B5E5)` | fundo · card |
| `css/descobrir-destinos.css:1292` | .banner-poucos-resultados | `linear-gradient(135deg, #FFF3E0 0%, #FFF8E1 100%)` | fundo |
| `css/descobrir-destinos.css:1311` | .hero-section | `linear-gradient(135deg, var(--orange-primary) 0%, #F59E42 100%)` | fundo · header/topo |
| `css/todos-destinos.css:117` | .date-chip | `linear-gradient(135deg, #FFF8F3, #FFF3E0)` | fundo · selo/chip |
| `css/todos-destinos.css:121` | .combinacoes-info | `linear-gradient(135deg, #E3F2FD, #F0F8FF)` | fundo · dica/info |
| `css/todos-destinos.css:150` | .progress-fill | `linear-gradient(90deg, var(--orange-primary), var(--blue-secondary))` | fundo |
| `css/todos-destinos.css:176` | .tripinha-message | `linear-gradient(135deg, #FFF8F3, #FFF3E0)` | fundo · Tripinha |
| `css/todos-destinos.css:374` | .best-dates-badge | `linear-gradient(135deg, #E3F2FD, #F0F8FF)` | fundo · selo/chip |
| `css/todos-destinos.css:449` | .hero-section | `linear-gradient(135deg, var(--orange-primary) 0%, #F59E42 100%)` | fundo · header/topo |
| `css/comparar-voos.css:82` | .hero-section | `linear-gradient(135deg, var(--orange) 0%, #F59E42 100%)` | fundo · header/topo |
| `css/comparar-voos.css:442` | .progress-bar | `linear-gradient(90deg, var(--orange), var(--blue))` | fundo |
| `css/comparar-voos.css:552` | .matrix-section::after | `linear-gradient(to left, rgba(255,255,255,0.95) 0%, transparent 100%)` | fundo |
| `css/comparar-voos.css:623` | .winner-card | `linear-gradient(135deg, var(--green) 0%, var(--green-dark) 100%)` | fundo · card |
| `css/comparar-voos.css:1066` | .winner-card-indicativo | `linear-gradient(135deg, #5f6b7a 0%, #46505c 100%)` | fundo · card, dica/info |
| `js/comparar-voos.js:928` | (style inline / JS) | `<div class="fade-in" style="animation-delay:.12s;background:linear-gradient(135deg,#E87722 0%,#D66A1A 100%);bo` | fundo |
| `css/voos-baratos.css:90` | .hero-section | `linear-gradient(135deg, var(--orange) 0%, #F59E42 100%)` | fundo · header/topo |
| `css/voos-baratos.css:391` | .btn-submit | `linear-gradient(135deg, var(--orange) 0%, var(--orange-dark) 100%)` | fundo · botão |
| `css/voos-baratos.css:471` | .progress-bar | `linear-gradient(90deg, var(--orange), var(--blue), var(--orange))` | fundo |
| `css/voos-baratos.css:555` | .winner-card | `linear-gradient(135deg, var(--green) 0%, var(--green-dark) 100%)` | fundo · card |
| `css/voos-baratos.css:772` | .chart-bar.cheapest | `linear-gradient(180deg, var(--green) 0%, var(--green-dark) 100%)` | fundo |
| `css/voos-baratos.css:776` | .chart-bar.normal | `linear-gradient(180deg, var(--blue) 0%, var(--blue-dark) 100%)` | fundo |
| `css/voos-baratos.css:780` | .chart-bar.expensive | `linear-gradient(180deg, var(--orange) 0%, var(--orange-dark) 100%)` | fundo |
| `js/voos-baratos.js:238` | (style inline / JS) | `slider.style.background = `linear-gradient(to right, var(--orange) ${pct}%, var(--gray-border) ${pct}%)`;` | fundo |
| `js/voos-baratos.js:327` | (style inline / JS) | `slider.style.background = `linear-gradient(to right, var(--orange) ${pct}%, var(--gray-border) ${pct}%)`;` | fundo |
| `css/voos.css:45` | .search-section | `linear-gradient(135deg,var(--white) 0%,#FFFAF5 100%)` | fundo |
| `css/voos.css:123` | .progress-fill | `linear-gradient(90deg,var(--orange),var(--blue))` | fundo |
| `css/voos.css:301` | .searching-banner-inner | `linear-gradient(135deg,#FFF3E0,#FFF8E1)` | fundo |
| `css/voos.css:360` | .hero-section | `linear-gradient(135deg, var(--orange-primary) 0%, #F59E42 100%)` | fundo · header/topo |
| `css/escapadas.css:132` | .feriado-bar | `linear-gradient(135deg, #7B3FA0 0%, #9C5FC4 100%)` | fundo · feriado |
| `css/discovery.css:42` | .discovery-hero | `linear-gradient(135deg, var(--orange-primary) 0%, var(--orange-light) 100%)` | fundo · header/topo |
| `css/discovery.css:341` | .tripinha-insight-bar | `linear-gradient(135deg, #FFF8F0 0%, #FFF3E8 100%)` | fundo · Tripinha |
| `css/discovery.css:675` | .tripinha-pick-card | `linear-gradient(135deg, #FFF8F0 0%, #FFF3E8 100%)` | fundo · Tripinha, card |
| `css/discovery.css:1020` | .cta-button | `linear-gradient(135deg, var(--orange-primary), var(--orange-light))` | fundo · botão |
| `css/discovery.css:1053` | .share-fab-discovery | `linear-gradient(135deg, var(--orange-primary), var(--blue-secondary))` | fundo · compartilhar |
| `css/roteiro-viagem.css:50` | .hero-section | `linear-gradient(135deg, var(--blue-secondary) 0%, #33B5E5 100%)` | fundo · header/topo |
| `css/roteiro-viagem.css:203` | .destino-card-header | `linear-gradient(135deg, rgba(0, 163, 224, 0.08) 0%, rgba(0, 163, 224, 0.03) 100%)` | fundo · header/topo, card |
| `css/roteiro-viagem.css:698` | .progress-fill | `linear-gradient(90deg, var(--blue-secondary), var(--orange-primary))` | fundo |
| `css/roteiro-viagem.css:838` | .destino-separator-line | `linear-gradient(90deg, transparent, var(--orange-primary), transparent)` | fundo |
| `css/roteiro-viagem.css:858` | .destino-separator-line.retorno | `linear-gradient(90deg, transparent, var(--blue-secondary), transparent)` | fundo |
| `css/roteiro-viagem.css:862` | .destino-separator-badge.retorno | `linear-gradient(135deg, var(--blue-secondary), #0090C7)` | fundo · selo/chip |
| `css/roteiro-viagem.css:873` | .transicao-badge | `linear-gradient(135deg, rgba(232, 119, 34, 0.08), rgba(0, 163, 224, 0.08))` | fundo · selo/chip |
| `quemsomos.html:56` | .header | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · header/topo |
| `quemsomos.html:71` | .header::before | `repeating-linear-gradient( 45deg, transparent, transparent 10px, rgba(255, 255, 255, 0.05) 10px, rgba(255, 255` | fundo · header/topo |
| `quemsomos.html:157` | .intro-section | `linear-gradient(135deg, rgba(232, 119, 34, 0.08) 0%, rgba(0, 163, 224, 0.08) 100%)` | fundo |
| `quemsomos.html:220` | .feature-card | `linear-gradient(135deg, #F9F9F9 0%, #FFFFFF 100%)` | fundo · card |
| `quemsomos.html:256` | .stat-card | `linear-gradient(135deg, #FFFFFF 0%, #F9F9F9 100%)` | fundo · card |
| `quemsomos.html:287` | .tripinha-section | `linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%)` | fundo · Tripinha |
| `quemsomos.html:305` | .tripinha-section::before | `linear-gradient(90deg, #E87722 0%, #00A3E0 100%)` | fundo · Tripinha |
| `quemsomos.html:421` | .footer | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · rodapé |
| `quemsomos.html:706` | setTimeout(() => | `background: linear-gradient(135deg, #E87722, #00A3E0);` | fundo |
| `perguntasfrequentes.html:53` | .header | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · header/topo |
| `perguntasfrequentes.html:68` | .header::before | `repeating-linear-gradient( 45deg, transparent, transparent 15px, rgba(255, 255, 255, 0.05) 15px, rgba(255, 255` | fundo · header/topo |
| `perguntasfrequentes.html:142` | .intro-section | `linear-gradient(135deg, rgba(232, 119, 34, 0.08) 0%, rgba(0, 163, 224, 0.08) 100%)` | fundo |
| `perguntasfrequentes.html:193` | .category-title | `linear-gradient(135deg, rgba(0, 163, 224, 0.1) 0%, rgba(0, 163, 224, 0.05) 100%)` | fundo · título |
| `perguntasfrequentes.html:287` | .contact-section | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo |
| `perguntasfrequentes.html:304` | .contact-section::before | `radial-gradient(circle, rgba(255, 255, 255, 0.1) 2px, transparent 2px)` | fundo |
| `perguntasfrequentes.html:395` | .footer | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · rodapé |
| `termos.html:52` | .header | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · header/topo |
| `termos.html:115` | .intro | `linear-gradient(135deg, rgba(232, 119, 34, 0.1) 0%, rgba(0, 163, 224, 0.1) 100%)` | fundo |
| `termos.html:205` | .contact-section | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo |
| `privacidade.html:52` | .header | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · header/topo |
| `privacidade.html:115` | .intro | `linear-gradient(135deg, rgba(232, 119, 34, 0.1) 0%, rgba(0, 163, 224, 0.1) 100%)` | fundo |
| `privacidade.html:196` | .contact-section | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo |
| `cookies.html:52` | .header | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo · header/topo |
| `cookies.html:115` | .intro | `linear-gradient(135deg, rgba(232, 119, 34, 0.1) 0%, rgba(0, 163, 224, 0.1) 100%)` | fundo |
| `cookies.html:195` | .cookie-type.essential | `linear-gradient(135deg, rgba(76, 175, 80, 0.05) 0%, rgba(76, 175, 80, 0.1) 100%)` | fundo |
| `cookies.html:200` | .cookie-type.functional | `linear-gradient(135deg, rgba(255, 152, 0, 0.05) 0%, rgba(255, 152, 0, 0.1) 100%)` | fundo |
| `cookies.html:205` | .cookie-type.analytics | `linear-gradient(135deg, rgba(33, 150, 243, 0.05) 0%, rgba(33, 150, 243, 0.1) 100%)` | fundo |
| `cookies.html:210` | .cookie-type.marketing | `linear-gradient(135deg, rgba(156, 39, 176, 0.05) 0%, rgba(156, 39, 176, 0.1) 100%)` | fundo |
| `cookies.html:318` | .contact-section | `linear-gradient(135deg, #E87722 0%, #00A3E0 100%)` | fundo |
| `js/benetrip-preferences-integration.js:127` | function _showPrefsBanner(prefs) | `background: linear-gradient(135deg, rgba(232,119,34,0.08), rgba(0,163,224,0.08));` | fundo |
| `js/vai-e-vem-promo.js:25` | .vev-promo-cta | `'.vev-promo-cta { flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; padding: 11px 20px; bac` | fundo · botão |

## 6. Conflitos com as regras e perguntas antes da Fase 1

Pontos em que o pedido conflita com o código ou com ele mesmo. Preciso da sua decisão em cada um.

1. **Hover do botão primário reprova.** Texto `#21272A` sobre `--cor-acao-hover` `#D2691C` dá 4,16:1. Opções: escurecer o fundo no hover (fica mais longe de 4,5:1, porque o texto também é escuro) ou clarear, por exemplo `#EE8A3F` (6,01:1 com texto escuro). Minha sugestão é clarear: com texto escuro, o hover precisa ir para o lado claro.

2. **`#6B7280` reprova fora do branco.** Como `--cor-texto-secundario` e `--cor-alta`: 4,83:1 no branco, mas 4,47:1 sobre `--cor-fundo-pagina` `#F5F6F8` e 4,35:1 sobre `--cor-destaque-fundo` `#FDF1E7`. Texto secundário direto no fundo da página existe hoje (rodapés, "Atualizado hoje", legendas fora de card). Sugestão: `#5F6672` (5,78:1 no branco, 5,35:1 no fundo da página, 5,21:1 no destaque).

3. **Cinza claro dos links do rodapé não está na lista de tokens.** A regra 12 pede "links em cinza claro com contraste ≥ 4,5:1" sobre `#21272A`. Precisa de um token novo, por exemplo `--cor-rodape-link: #D1D5DB` (10,3:1). Confirma o nome e o valor?

4. **Raio e altura do botão primário são layout.** A tarefa diz "só mexe em cor", mas a regra 1 pede mesmo raio e mesma altura. Hoje há sete raios (999px, 30px, 20px, 16px, 12px, 8px, 50px). Qual vale? Sugestão: 12px, altura mínima 48px. A home perderia a pílula.

5. **Hex fora do tokens.css que não dá para trocar por variável.**
   - `<meta name="theme-color">` em home, comparar-voos, vai-e-vem, voos-baratos, voos e roteiro-viagem (este último em azul). Meta tag não lê variável CSS. Proposta: manter como exceção, todas em `#E87722`, ou tirar a tag.
   - Logo do Google no modal de login (`#4285F4`, `#34A853`, `#FBBC05`, `#EA4335`): é a marca do Google no botão "Entrar com Google". Proposta: tratar como ilustração e manter.
   - Botões de WhatsApp (`#25D366`) em compartilhar de comparar-voos, destinos-baratos e escapadas. Manter a cor do WhatsApp ou trocar pelo botão secundário?

6. **CSS montado em JavaScript.** O header (`benetrip-header.js`), o modal de login, o aviso de rascunho, a promo do Vai e Vem e os estilos inline de `comparar-voos.js` e `voos-baratos.js` têm cores dentro de strings JS. O critério de aceite fala de "CSS e HTML". Proposta: trocar também esses por `var(--…)`, para que o `grep` dê zero fora do tokens.css em `public/` e `api/` (fora imagens e as exceções do item 5).

7. **Home com CSS embutido.** `api/home-page.js` lê `home-page.css` e o coloca num `<style>` no HTML para não ter pedido bloqueante no celular. Um `<link>` para `tokens.css` acrescenta esse pedido. Proposta: embutir o `tokens.css` do mesmo jeito na home (o arquivo continua único; só é lido no servidor) e usar `<link>` nas outras páginas.

8. **Escala barato/médio/caro não é queda/alta.** Comparar-voos pinta a matriz de preços em verde (barata), azul (média) e laranja (cara); vai-e-vem tem selos "barato" verde, "médio" e "caro" vermelho e a borda colorida no card da semana; voos-baratos pinta as barras do gráfico em degradê verde, azul e laranja pelo mesmo critério. A regra 5 cobre queda e alta, não a classificação. Proposta: barata em `--cor-queda` (texto e borda, fundo branco), média neutra, cara em `--cor-alta` cinza com seta ↑, sem vermelho. Confirma?

9. **Tags de categoria do Roteiro.** `roteiro-viagem.css` tem nove cores de tag (imperdível laranja, família verde, histórico marrom, gastronômico laranja escuro, compras roxo, relaxante verde-azulado, aventura vermelho, cultural azul escuro, gratuito verde, romântico vermelho escuro), todas com texto branco. Sem roxo e sem vermelho, nove cores não cabem na paleta. Proposta: todas as tags no mesmo estilo (fundo `--cor-destaque-fundo`, texto `--cor-texto`), diferenciadas só pelo rótulo.

10. **Calendário (flatpickr).** O dia selecionado hoje é laranja sólido com branco em quatro páginas e azul sólido no roteiro. Pela regra 3 vira fundo claro com borda de 2px. No intervalo (ida até volta), os dias do meio usam `inRange`. Proposta: início e fim com o selecionado padrão; dias do meio só com `--cor-destaque-fundo`, sem borda.

11. **Escopo do "nenhum hex solto".** Fora da sua lista ficaram páginas que ainda são servidas: `minha-conta.html` (degradê laranja-azul no topo), `multidatas.html`, `compararvoos.html` (versão antiga do comparar), `destinos.html`, `chat.html`, `itinerary*.html`, `flights.html`, `create-itinerary.html`, `manual-itinerary.html`, `confirmation.html`, `offline.html`, `api-error.html`, `auth-callback.html`, `admin-instagram.html`, `teste-*.html`, além de `styles.css` (4.383 linhas) e outros CSS só usados por elas. Entram nesta tarefa, ficam de fora (e o `grep` de aceite olha só as páginas listadas) ou algumas devem ser apagadas?

12. **Contraste dentro de componentes da paleta atual que a Fase 2 não cita.** Selo de rascunho, banners de aviso amarelos (`#FFF8E1`/`#B8860B`, `#FEF3C7`/`#92400E`), selo "Internacional" azul sólido com branco (2,87:1) em destinos-baratos, selo "confiança da fonte" (`.fonte-alta`). Vou tratar avisos como `--cor-info-fundo` com `--cor-texto` e selos informativos como o selo secundário (branco com borda). Se preferir outra coisa, me diga.

### Capturas "antes"

Tiradas de produção (mesmo commit do `main`), em 375px e 1366px, página inteira, depois de rolar até o fim para disparar as animações: home, destinos-baratos, escapadas, vai-e-vem, voos-baratos, descobrir-destinos e perguntasfrequentes. Não subi para o repositório (13 MB); ficam no scratchpad desta sessão e podem ser refeitas de produção a qualquer momento antes do deploy da Fase 2. As telas de resultado das ferramentas não foram capturadas, porque exigiriam fazer buscas novas na SearchAPI (regra 1 do projeto).
