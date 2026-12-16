# Endpoints de `api/`

Varredura de 16/12/2026 no branch `claude/seguranca-admin-teste` (commit `3c52910`). Produção conferida no mesmo dia em `https://benetrip.com.br`, que ainda roda o código do `main`. Nada foi apagado nem alterado nesta varredura.

## Os que juntam as três condições

Chamam serviço pago, não têm autenticação nem limite, e nenhuma página atual os usa:

| Rota | Serviço pago | Quem chama | Produção |
|---|---|---|---|
| `/api/multidatas` | SearchAPI (Google Flights), uma busca por combinação de ida e volta, **sem teto**: 20 idas × 20 voltas num só POST viram 400 buscas | só `multidatas.html`, que já responde 308 para `/comparar-voos` | 405 no GET (o POST está ativo) |
| `/api/itinerary-generator` | Gemini e Cerebras (LLM) | só legadas: `itinerary.html`, `itinerary2.html`, `itinerary_old.html`, `create-itinerary.html` (308), `manual-itinerary.html` | 405 no GET (o POST está ativo) |
| `/api/image-search` | Google Places (Text Search) e Google Custom Search, ambos cobrados acima da cota gratuita. Pexels e Unsplash entram como reserva, são gratuitos com limite. O cache é em memória, por instância e só dos pontos turísticos; não impede chamadas repetidas | só legadas: `destinos.html`, `itinerary.html`, `itinerary2.html`, `itinerary_old.html`, `create-itinerary.html`, `manual-itinerary.html` | 400 sem `query` |

Dois quase entram na lista, mas não sei se o serviço é pago, porque depende da conta e das variáveis na Vercel:

| Rota | Serviço | Quem chama | Produção |
|---|---|---|---|
| `/api/test` | Amadeus. Usa o ambiente de teste, gratuito, a não ser que `AMADEUS_ENV=production`. É gêmeo do `/api/amadeus-test` que já saiu neste branch | nenhuma página | 405 no GET (o POST está ativo) |
| `/api/weather` | WeatherAPI.com. Tem plano gratuito com cota, e não sei qual é o plano da conta. Cache em memória por instância | só legadas: `itinerary.html`, `itinerary2.html`, `itinerary_old.html`, `create-itinerary.html`, `manual-itinerary.html` | 400 sem `city` |

## Outros pontos que pedem atenção

**Os crons de coleta falham abertos.** `/api/cron/update-discovery` e `/api/cron/update-escapadas` usam a mesma regra antiga das rotas do Instagram: `if (cronSecret && !autorizado) return 401`. Se `CRON_SECRET` não estiver definida em Production, qualquer pessoa dispara a coleta inteira (SearchAPI, e Cerebras no update-discovery). Com a variável definida, ficam fechados. Não sondei os dois por isso. O `instagram-post` já foi corrigido neste branch.

**Já removidos neste branch, mas ainda no ar até o merge:** `/api/recommendations` (LLM), `/api/z-old_recommendations` (Groq) e `/api/amadeus-test` (Amadeus). Os três responderam 405 a um GET em produção, o que mostra que o POST continua aberto.

**Pagos e abertos, mas usados pelo produto.** Estes não entram no destaque porque uma página atual depende deles. Mesmo assim, qualquer pessoa pode chamá-los direto, sem página: `cheapest-flights`, `compare-flights`, `search-destinations`, `vai-e-vem`, `generate-itinerary`, `rank-destinations`, `seasonality` e `discovery-smart-filter`. Nenhum tem limite por IP. Os tetos que existem limitam o tamanho de uma chamada, não o número de chamadas: 200 combinações em `cheapest-flights` e `vai-e-vem`, 4 idas × 4 voltas em `compare-flights`. `escapadas-live` é o único com proteção real contra repetição: só aceita janela ativa, e a CDN guarda a resposta por 30 minutos para cada origem e janela.

## Tabela completa

"Página atual" são as páginas do escopo do site hoje: home, destinos baratos, escapadas, as sete ferramentas, minha conta e as institucionais. As legadas são as de `docs/cores/paginas-legadas.md`. Supabase não conta como serviço pago aqui, porque é cobrado por plano e não por chamada. Travelpayouts também não conta: a API de afiliado não cobra por chamada, até onde sei.

A sondagem de produção usa sempre uma requisição que o código recusa antes de qualquer chamada externa: GET em rota que só aceita POST (405), GET sem o parâmetro obrigatório (400) ou OPTIONS. As páginas e leituras do Supabase foram chamadas com GET normal.

| Rota | Página atual que chama | Serviço pago | Autenticação ou segredo | Limite por IP ou cache | Produção |
|---|---|---|---|---|---|
| `/api/auth/config` | sim: todas, via `benetrip-auth.js` (e `admin-instagram.html`) | não | não (devolve a configuração pública do Supabase) | não | 200 |
| `/api/cheapest-flights` | sim: voos-baratos | SearchAPI | não | não; teto de 200 combinações por chamada | 405 (GET) |
| `/api/compare-flights` | sim: comparar-voos (e a legada `compararvoos.html`) | SearchAPI; Travelpayouts para completar propostas | não | não; teto de 4 idas × 4 voltas e 9 passageiros | 405 (GET) |
| `/api/cron/instagram-post` | não (Vercel Cron, diário) | Cerebras e Pexels, via `generate-post` | `CRON_SECRET`: falha fechada neste branch; no `main`, aberta sem a variável | não | não sondado: no `main`, qualquer método dispara o fluxo se a variável faltar |
| `/api/cron/update-discovery` | não (Vercel Cron) | SearchAPI e Cerebras | `CRON_SECRET`, **aberta se a variável faltar** | não | não sondado, pelo mesmo motivo |
| `/api/cron/update-escapadas` | não (Vercel Cron) | SearchAPI | `CRON_SECRET`, **aberta se a variável faltar** | não | não sondado, pelo mesmo motivo |
| `/api/destinos-baratos-page` | sim: é a página `/destinos-baratos` (rewrite) | não (lê snapshot do Supabase; o texto da Tripinha é montado sem LLM) | não | cache de CDN: 6 h, mais 1 dia de stale | 200 |
| `/api/discovery` | sim: destinos-baratos (troca de cidade) | não (Supabase) | não | cache de CDN: 1 h | 400 sem `origem` |
| `/api/discovery-smart-filter` | sim: destinos-baratos (filtro em texto livre) | Cerebras; sem chave, cai em busca por texto | não | não | 405 (GET) |
| `/api/escapadas-live` | sim: escapadas (cidade fora das 30 com snapshot) | SearchAPI | não | só janela ativa; cache de CDN de 30 min por origem e janela | 400 sem `origem` |
| `/api/escapadas-page` | sim: é a página `/escapadas` (rewrite) | não (Supabase) | não | cache de CDN: 6 h, mais 1 dia de stale | 200 |
| `/api/flight-click` | sim: voos | não (Travelpayouts) | não | não | 405 (GET) |
| `/api/flight-redirect` | não: só a legada `flights.html` | não (Travelpayouts) | não | não | 400 sem parâmetros |
| `/api/flight-results` | sim: voos (e a legada `flights.html`) | não (Travelpayouts) | não | não | 400 sem `uuid` |
| `/api/flight-search` | sim: voos (e legadas via `api.js` e `flights.js`) | não (Travelpayouts; repassa o IP do visitante) | não | não | 405 (GET) |
| `/api/generate-itinerary` | sim: roteiro-viagem | Gemini e Cerebras; SearchAPI (Google Maps) para os lugares | não | cache em memória por instância dos lugares (`external-cache`) | 405 (GET) |
| `/api/home-page` | sim: é a home `/` (rewrite) | não (Supabase) | não | não | 200 |
| `/api/image-search` | não: só legadas | Google Places e Google Custom Search; Pexels e Unsplash | não | cache em memória por instância, só de pontos turísticos | 400 sem `query` |
| `/api/instagram/card` | não (chamada pelo `generate-post` para gerar a imagem do post) | não (gera a imagem no servidor) | não | cache de 1 h | 400 com formato inexistente |
| `/api/instagram/formats` | não | não | não | não | 500: é um módulo sem handler, publicado como função por estar em `api/` |
| `/api/instagram/generate-post` | só `admin-instagram.html` e o cron | Cerebras e Pexels | `CRON_SECRET`: falha fechada neste branch; no `main`, aberta sem a variável | não | 200 (OPTIONS) |
| `/api/instagram/persona-simulator` | não | não | não | não | 500: módulo sem handler, como o `formats` |
| `/api/instagram/publish` | só `admin-instagram.html` e o cron | não (Graph API da Meta) | `CRON_SECRET`: falha fechada neste branch; no `main`, aberta sem a variável | não | 405 (GET) |
| `/api/itinerary-generator` | não: só legadas | Gemini e Cerebras | não | não | 405 (GET) |
| `/api/multidatas` | não: só `multidatas.html` (308) | SearchAPI, sem teto de combinações | não | não | 405 (GET) |
| `/api/rank-destinations` | sim: descobrir-destinos | Cerebras | não | não | 405 (GET) |
| `/api/search-destinations` | sim: descobrir-destinos, todos-destinos, destinos-baratos | SearchAPI (Google Travel Explore) | não | não | 405 (GET) |
| `/api/seasonality` | sim: descobrir-destinos | Cerebras; SearchAPI para a pesquisa na web (`web-grounding`) | não | cache em memória por instância; o `Cache-Control` não vale para POST | 405 (GET) |
| `/api/sitemap` | sim: é o `/sitemap.xml` (rewrite) | não (Supabase) | não | cache de CDN: 1 dia | 200 |
| `/api/sugestao-origem` | sim: descobrir-destinos | não (cidade pelo cabeçalho da Vercel) | não | não (`no-store`) | 200 |
| `/api/test` | não | Amadeus (teste por padrão; produção se `AMADEUS_ENV=production`) | não | não | 405 (GET) |
| `/api/tripinha-insight` | sim: destinos-baratos | não (texto montado a partir dos dados, sem LLM) | não | não | 405 (GET) |
| `/api/vai-e-vem` | sim: vai-e-vem | SearchAPI; Cerebras | não | não; teto de 200 combinações por chamada | 405 (GET) |
| `/api/weather` | não: só legadas | WeatherAPI.com (plano da conta desconhecido) | não | cache em memória por instância | 400 sem `city` |

`api/auth/x` é um arquivo de 1 byte sem extensão; não vira função. `api/_lib/` e `api/data/` não são publicados como rota.
