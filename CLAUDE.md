# Benetrip — contexto para sessões do Claude

Plataforma brasileira de planejamento de viagens. Vanilla HTML/CSS/JS servido da pasta `public/` na Vercel Pro, funções serverless em `api/`, Supabase (REST via `fetch`, sem SDK no servidor), voos via SearchAPI (Google Flights / google_travel_explore). Mascote: Tripinha, vira-lata caramelo que fala em primeira pessoa, tom leve.

## Regras inegociáveis

1. Não criar ferramenta nova e não adicionar chamada nova a API externa paga (SearchAPI, LLMs). O que a home exibe vem de dados já coletados e gravados (tabela `discovery_snapshots`). Ler o Supabase pode; gerar novas buscas de voo não.
2. Sem dados mock, fallback inventado ou número fixo fingindo ser dado. Se o dado não existe, a seção não aparece. Falha real é melhor que dado falso.
3. LLM não mexe em preço, código de aeroporto, data nem nome de cidade. Texto da Tripinha que cita número usa o número do dado bruto, nunca o do texto gerado.
4. Todo texto visível ao usuário em português do Brasil, com acentuação correta.
5. Entregar arquivos completos. Atualizar o número de versão no comentário de cabeçalho de cada arquivo alterado (ex.: v4.5 → v4.6) com uma linha de changelog.
6. Paleta: laranja #E87722, azul #00A3E0, branco #FFFFFF, cinza escuro #21272A. Títulos em Poppins, texto em Montserrat. Nenhuma cor fora disso.
7. Mobile primeiro. Testar em 375px e 1366px.
8. Os cards de resultado levam ao Google Flights de propósito. Não trocar por links de afiliado.

## Forma de trabalho

- Uma fase por vez. Ao fim de cada fase: arquivos alterados com a nova versão, o que foi testado, o que ficou pendente. Parar para revisão e deploy do dono.
- Se algo contradiz o pedido ou exige dado inexistente, parar e perguntar em vez de contornar.

## Mapa rápido do código

- Snapshots: `discovery_snapshots` (uma linha por `data`+`origem`+`tipo`). `tipo = 'destinos-baratos'` vem de `api/cron/update-discovery.js`; `tipo = 'fds-AAAA-MM-DD'` e `'feriado-<slug>-<ano>'` vêm de `api/cron/update-escapadas.js`. Origens em `api/data/brazilian-airports.json` (cópia idêntica em `public/assets/data/`): 28 `cidades` com página + `aeroportos_extras` (CGH e SDU, mostrados na página de São Paulo e do Rio) = 30 origens nos crons, via `carregarOrigensDoCron()`. Cidades com vários aeroportos levam `aeroportos` (e `aeroportos_marcados`, se o padrão não for todos): em /destinos-baratos e /escapadas o seletor "Aeroportos de saída" junta os snapshots de cada aeroporto com `combinarDestinos()` (nas escapadas, `combinarEscapadas()` em `escapadas-shared.js`: voo que cabe na janela vence antes do preço) (servidor em `discovery-shared.js`, espelho em `benetrip-origens.js`), filtro por `?aeroportos=`. Aeroporto sem snapshot não aparece no seletor.
- SSR existente: `api/destinos-baratos-page.js` e `api/escapadas-page.js`, ligados por `rewrites` no `vercel.json`. Funções compartilhadas em `api/_lib/discovery-shared.js`, `api/_lib/escapadas-shared.js`, `api/_lib/feriados.js`.
- Busca de cidade das páginas de preço e da home (`public/assets/js/home-page.js`, que leva a origem em tempo real para `/destinos-baratos?origem=XXX&nome=...`): `public/assets/js/benetrip-origens.js` (escolha só por itens da lista) sobre `benetrip-places.js` (autocomplete Travelpayouts). Busca ao vivo com teto diário em `api/_lib/limite-ao-vivo.js` (tabela `busca_ao_vivo_uso`, SQL em `supabase-setup-busca-ao-vivo.sql`).
- Header compartilhado: `public/assets/js/benetrip-header.js` (injeta header, menu lateral e overlay em `#benetrip-header-root`).
- Analytics: Vercel Web Analytics (`/_vercel/insights/script.js`) + wrapper de eventos `public/assets/js/benetrip-analytics.js`.
- Testes: `npm test` (node:test, pasta `tests/`).
