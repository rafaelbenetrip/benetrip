# Páginas legadas

Páginas fora do escopo do sistema de cores e fora do `grep` de aceite. Nada foi apagado nem alterado aqui (as páginas de teste saem num commit de segurança separado, no branch `claude/seguranca-admin-teste`). Levantamento de 16/12/2026, código no commit `3d89217` e produção em `https://benetrip.com.br`.

Como foi conferido:
- **Link no site:** busca por `href`, `location.href`, `location.replace` e `window.open` com o nome da página em todo `public/`, `api/`, `middleware.js` e `vercel.json`. "Só de legadas" quer dizer que o link existe, mas num arquivo que só é carregado por outra página legada; nenhuma página atual (home, header, menu, rodapé, ferramentas, institucionais) aponta para ela.
- **Sitemap:** `api/sitemap.js`. Nenhuma página desta lista está no sitemap.
- **Produção:** `curl` sem login na URL limpa (a Vercel está com `cleanUrls`, então `/x.html` sempre responde 308 para `/x`).

| Página | Link no site | robots.txt | Produção (sem login) | Página atual que substitui |
|---|---|---|---|---|
| `multidatas.html` | nenhum | liberada | 308 para `/comparar-voos` (redirect já existe no `vercel.json`) | comparar-voos |
| `compararvoos.html` | nenhum | liberada | **200** | comparar-voos |
| `destinos.html` | só de legadas (`app.js`, `flights.js`, `voos-interface.js`, `loading-transition.js`, usados por chat e flights) | liberada | **200** | descobrir-destinos |
| `chat.html` | só de legadas (`inicio/index.html`, `destinos.js`) | liberada | **200** em `/chat` | descobrir-destinos |
| `chat/index.html` | nenhum | liberada | inacessível: `/chat/` e `/chat/index.html` dão 308 para `/chat`, que serve `chat.html` | descobrir-destinos |
| `itinerary.html` | só de legadas (`flight-redirect.js`, usado por flights) | liberada | **200** | roteiro-viagem |
| `itinerary2.html` | só de legadas (`inicio/index.html`) | liberada | **200** | roteiro-viagem |
| `itinerary_old.html` | nenhum | liberada | **200** | roteiro-viagem |
| `flights.html` | só de legadas (`app.js`, `itinerary.js`) | liberada | **200** | voos |
| `create-itinerary.html` | nenhum | liberada | 308 para `/roteiro-viagem` (redirect já existe) | roteiro-viagem |
| `manual-itinerary.html` | nenhum | liberada | **200** | roteiro-viagem |
| `teste-amadeus.html` | nenhum | bloqueada | **200** (removida no commit de segurança, ainda sem deploy) | nenhuma (página de teste) |
| `teste-api.html` | nenhum | bloqueada | **200** (removida no commit de segurança, ainda sem deploy) | nenhuma (página de teste) |
| `admin-instagram.html` | nenhum | liberada hoje; `Disallow` no commit de segurança | **200** | nenhuma (ferramenta interna) |
| `confirmation.html` | nenhum | bloqueada | **200** | nenhuma: diz "Reserva Confirmada!", e a Benetrip não vende passagem nem hospedagem |
| `api-error.html` | nenhum | bloqueada | **200** | nenhuma (nenhum código redireciona para ela) |
| `inicio/index.html` | nenhum | liberada | **200** em `/inicio` | home (`/`); a página antiga tem links para `chat.html` e `itinerary2.html` |
| `hoteis/index.html` | nenhum (só uma regra de SEO em `seo-meta.js`) | liberada | **200** em `/hoteis` | nenhuma: o site atual não tem busca de hotel |
| `redirect.html` | só de legadas (`flights.js`, `flight-redirect.js`) | bloqueada | **200** | nenhuma: era a saída para parceiro de afiliado do fluxo antigo; os cards atuais vão direto ao Google Flights |
| `assets/css/styles.css` | carregado por chat, destinos, flights, itinerary, itinerary2, itinerary_old, create-itinerary e **confirmation** (que está no escopo) | | 200 | sai junto com as páginas acima; confirmation precisa de estilo próprio |

## Acesso público de admin e teste

As três páginas abrem em produção sem login. Não mudei nada.

**`admin-instagram.html`** (200, e o `robots.txt` não a bloqueia). A página em si não mostra dado: pede a `CRON_SECRET` num campo e a guarda no `localStorage`. As ações chamam `/api/instagram/generate-post` e `/api/instagram/publish`, que exigem `Authorization: Bearer <CRON_SECRET>`. Só que as duas funções aceitam a chamada **sem autenticação quando a variável `CRON_SECRET` não está definida** (`|| !cronSecret` em `generate-post.js:357` e `publish.js:171`). Não testei em produção porque, se a variável faltar, o teste geraria e publicaria um post de verdade, com custo de LLM. Vale conferir na Vercel se `CRON_SECRET` está definida em Production. A página também usa a chave digitada como `apikey` para ler a tabela `instagram_posts` direto no Supabase.

**`teste-amadeus.html`** (200, bloqueada no robots). Chama `/api/amadeus-test`, que é público (só exige POST) e faz login na API da Amadeus com as credenciais do servidor. Qualquer pessoa pode disparar chamadas à Amadeus por ali.

**`teste-api.html`** (200, bloqueada no robots). Chama `/api/recommendations` com dados fixos. Cada clique gera uma chamada de LLM paga. Correção feita depois: nenhuma página atual usa esse endpoint; ele só é chamado por `assets/js/ai-service.js`, que só as legadas `chat.html`, `chat/index.html` e `destinos.html` carregam (além da própria teste-api). Não tem limite de chamadas por IP.

## Achados da Fase 2

**JS compartilhado em página legada sem `tokens.css`.** Os scripts abaixo passaram a usar `var(--cor-*)` nas cores que escrevem direto no elemento. Nas páginas atuais isso funciona porque todas carregam `tokens.css`; nestas legadas a variável não existe e o navegador cai na cor herdada (o resto da página não muda):

| Página legada | Script compartilhado | O que perde a cor |
|---|---|---|
| `itinerary2.html` | `benetrip-autosave.js` | aviso flutuante de rascunho salvo: fica sem fundo, só o texto |
| `chat.html`, `chat/index.html` | `benetrip-places.js` | cor das mensagens "Nenhum resultado" e de erro do autocompletar |
| `compararvoos.html` | `benetrip-places.js` | idem |
| `multidatas.html` | `benetrip-places.js`, `vai-e-vem-promo.js` | idem, e o card da promo fica sem fundo e sem borda (a página responde 308 para `/comparar-voos`, então ninguém a vê) |

Decisão do dono: não corrigir. Essas páginas entram na decisão de redirecionar ou apagar. No branch `claude/seguranca-admin-teste`, `chat.html`, `chat/index.html` e `destinos.html` já respondem 301 para `/descobrir-destinos`.

**`assets/css/home.css` apagado.** Nenhuma página nem função de `api/` carregava esse arquivo (a home usa `home-page.css`, embutido pelo `api/home-page.js`). Saiu no commit seguinte ao da Fase 2, a pedido do dono.
