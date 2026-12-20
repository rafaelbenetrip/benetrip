// api/home-page.js - BENETRIP HOME SSR v1.5
// v1.5: linha de aviso (role="status") abaixo da busca de origem: ao escolher
//       uma cidade, mostra que a nova cidade está abrindo.
// v1.4: busca "Saindo de outra cidade?" igual à do Destinos Baratos: cidades
//       com preços diários, Congonhas e Santos Dumont (AEROPORTOS_EXTRAS) e
//       aeroportos do mundo pelo autocomplete (benetrip-places.js +
//       benetrip-origens.js), que abrem a busca em tempo real.
// v1.3: tokens.css (cores do site) embutido no mesmo <style> da home, antes do
//       home-page.css; sem o arquivo no bundle, cada um volta para o seu <link>.
// v1.2: medição (fase 4): carrega benetrip-analytics.js; cards, balão e feriados
//       levam data-aeroporto / data-posicao / data-janela para os eventos.
// v1.1: CORREÇÃO da queda da home em produção (FUNCTION_INVOCATION_FAILED):
//       a leitura do CSS usava new URL(..., import.meta.url), que quebra no
//       build CommonJS da Vercel ao carregar o módulo. Agora lê só por
//       process.cwd() e qualquer falha volta para o <link> do CSS. A lista de
//       cidades do autocomplete vem de ORIGENS (sem fs), não do JSON.
// v1.0: home renderizada no servidor, com preços reais da origem do visitante.
//       CSS da home embutido, foto da oferta pré-carregada e scripts com defer
//       (desempenho no celular igual ou melhor que a home estática anterior).
//
// Roteamento:
//   middleware.js lê x-vercel-ip-city e reescreve "/" para
//   /api/home-page?origem=XXX (a origem entra na chave de cache do CDN).
//   vercel.json também reescreve "/" para cá: sem middleware, vale São Paulo.
//
// Dados (só leitura do Supabase, nenhuma busca de voo, nenhum LLM):
//   - snapshot 'destinos-baratos' da origem, com variação vs. média recente
//   - snapshots de feriado do Escapadas da mesma origem
// Origem sem snapshot cai em São Paulo. Falha de leitura não derruba a home:
// a seção que depende do dado simplesmente não aparece (e o cache fica curto).

import {
    escapeHtml,
    fetchSnapshotComVariacao,
    fmt,
    fmtPeriodo,
    buildGoogleFlightsUrl,
} from './_lib/discovery-shared.js';
import { janelasAtivas, fetchSnapshotsEscapadas, hojeISO } from './_lib/escapadas-shared.js';
import { ORIGEM_PADRAO, ORIGENS, AEROPORTOS_EXTRAS, origemPorCodigo } from './_lib/origem-detectada.js';
import {
    selecionarFaixa,
    falaDoBalao,
    feriadosDaHome,
    credibilidade,
    segundosDeCache,
    seloQueda,
} from './_lib/home-shared.js';
import { jsonLdSafe } from './_lib/text-safety.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://benetrip.com.br';
const OG_IMAGE = `${SITE_URL}/assets/images/favicon/web-app-manifest-512x512.png`;
const TRIPINHA_256 = '/assets/images/tripinha/tripinha-medalhao.webp';
const TRIPINHA_512 = '/assets/images/tripinha/tripinha-medalhao-512.webp';

// CSS da home embutido no HTML: um pedido bloqueante a menos no primeiro
// carregamento (o arquivo entra no bundle via "includeFiles" no vercel.json).
// Se não estiver acessível, volta para o <link> normal.
const CSS_TOKENS_URL = '/assets/css/tokens.css';
const CSS_HOME_URL = '/assets/css/home-page.css';
const CSS_TOKENS = lerCss('tokens.css');
const CSS_HOME = lerCss('home-page.css');

function lerCss(nome) {
    // Sem import.meta: a Vercel compila as funções de api/ para CommonJS e
    // import.meta.url chega vazio (foi o que derrubou a home na v1.0).
    try {
        const arquivo = path.join(process.cwd(), 'public', 'assets', 'css', nome);
        const css = readFileSync(arquivo, 'utf8');
        // Nunca deixa o conteúdo fechar a tag <style> antes da hora
        if (css && !/<\/style/i.test(css)) return css;
    } catch { /* sem o arquivo no bundle: usa o <link> */ }
    return null;
}

export default async function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return res.status(405).send('Método não permitido');
    }

    const pedida = origemPorCodigo(typeof req.query?.origem === 'string' ? req.query.origem : null);
    let origem = pedida || origemPorCodigo(ORIGEM_PADRAO);
    let falhou = false;

    let snapshot = await lerSnapshot(origem.codigo).catch((err) => {
        falhou = true;
        console.error(`[home-page] Erro ao ler destinos baratos de ${origem.codigo}:`, err);
        return null;
    });
    // Cidade detectada sem snapshot: a home mostra São Paulo. Se foi erro de
    // leitura, mantém a cidade (o título continua certo; as seções somem).
    if (!snapshot && !falhou && origem.codigo !== ORIGEM_PADRAO) {
        origem = origemPorCodigo(ORIGEM_PADRAO);
        snapshot = await lerSnapshot(origem.codigo).catch((err) => {
            falhou = true;
            console.error('[home-page] Erro ao ler destinos baratos de São Paulo:', err);
            return null;
        });
    }

    const hoje = hojeISO();
    const janelasFeriado = janelasAtivas(hoje).filter((j) => j.categoria === 'feriado');
    let janelasComDados = [];
    if (janelasFeriado.length > 0) {
        try {
            const porJanela = await fetchSnapshotsEscapadas(origem.codigo, janelasFeriado);
            janelasComDados = janelasFeriado.map((j) => ({ ...j, snapshot: porJanela.get(j.id) || null }));
        } catch (err) {
            falhou = true;
            console.error(`[home-page] Erro ao ler feriados de ${origem.codigo}:`, err);
        }
    }

    const agora = new Date();
    const faixa = selecionarFaixa(snapshot?.destinos || []);
    const html = renderPage({
        origem,
        // Lista pura (sem leitura de arquivo), espelho testado do JSON de cidades
        cidades: ORIGENS,
        faixa,
        fala: falaDoBalao(faixa[0]),
        credito: credibilidade(snapshot, agora),
        feriados: feriadosDaHome(janelasComDados, origem.slug),
        ano: new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', year: 'numeric' }).format(agora),
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Robots-Tag', 'index, follow');
    // Falha de leitura: cache curto para a próxima visita tentar de novo
    const sMaxAge = falhou ? 60 : segundosDeCache(agora);
    res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${sMaxAge}, stale-while-revalidate=600`);
    return res.status(200).send(html);
}

async function lerSnapshot(codigo) {
    const snap = await fetchSnapshotComVariacao(codigo);
    return snap && Array.isArray(snap.destinos) && snap.destinos.length > 0 ? snap : null;
}

function hrefDestinosBaratos(origem) {
    return origem.slug === 'sao-paulo' ? '/destinos-baratos' : `/destinos-baratos/${origem.slug}`;
}

function hrefEscapadas(origem) {
    return origem.slug === 'sao-paulo' ? '/escapadas' : `/escapadas/${origem.slug}`;
}

function hrefVoo(origem, d) {
    return buildGoogleFlightsUrl(origem.codigo, String(d.aeroporto).toUpperCase(), d.data_ida, d.data_volta);
}

// ============================================================
// PÁGINA
// ============================================================
function renderPage({ origem, cidades, faixa, fala, credito, feriados, ano }) {
    const cidade = escapeHtml(origem.nome);
    const titulo = `Passagens baratas saindo de ${origem.nome} | Benetrip`;
    const descricao = faixa.length > 0
        ? `Pra onde dá pra ir saindo de ${origem.nome}? Voos de ida e volta a partir de R$ ${fmt(Math.min(...faixa.map((d) => d.preco)))}, com preços reais pesquisados todos os dias. A Tripinha separa os destinos de praia, natureza e os feriados que valem a viagem.`
        : `Pra onde dá pra ir saindo de ${origem.nome}? Destinos baratos, escapadas de feriado e roteiros com a Tripinha, a vira-lata caramelo da Benetrip.`;

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name='impact-site-verification' value='1837f7ad-080e-487a-84d2-8e5b8b2f4634' />
    <meta name="verify-admitad" content="315383f785" />
    <title>${escapeHtml(titulo)}</title>
    <meta name="description" content="${escapeHtml(descricao)}">
    <link rel="canonical" href="${SITE_URL}/">
    <meta name="robots" content="index, follow">
    <meta name="theme-color" content="#E87722">

    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Benetrip">
    <meta property="og:title" content="${escapeHtml(titulo)}">
    <meta property="og:description" content="${escapeHtml(descricao)}">
    <meta property="og:url" content="${SITE_URL}/">
    <meta property="og:image" content="${OG_IMAGE}">
    <meta property="og:locale" content="pt_BR">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(titulo)}">
    <meta name="twitter:description" content="${escapeHtml(descricao)}">
    <meta name="twitter:image" content="${OG_IMAGE}">
    <script type="application/ld+json">${jsonLdSafe({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Benetrip',
        url: `${SITE_URL}/`,
        inLanguage: 'pt-BR',
    })}</script>

    <!-- Supabase Config (usado pelo benetrip-auth.js para login; os preços vêm do servidor) -->
    <meta name="supabase-url" content="https://dlccjeazkpxtijevusbp.supabase.co">
    <meta name="supabase-anon-key" content="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRsY2NqZWF6a3B4dGlqZXZ1c2JwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3Mjg3MDYsImV4cCI6MjA4NzMwNDcwNn0.lwKwqF74JrHOaghkcbysZQN8jWErVVwPnxzLG7t07QU">

    <link rel="icon" type="image/svg+xml" href="/assets/images/favicon/favicon.svg">
    <link rel="icon" type="image/x-icon" href="/favicon.ico">
    <link rel="icon" type="image/png" sizes="96x96" href="/assets/images/favicon/favicon-96x96.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/assets/images/favicon/apple-touch-icon.png">
    <link rel="manifest" href="/manifest.webmanifest">

    ${faixa[0] ? `<link rel="preload" as="image" href="${escapeHtml(faixa[0].imagem)}" fetchpriority="high">` : ''}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Montserrat:wght@400;500;600&display=swap" rel="stylesheet">

    ${CSS_TOKENS ? '' : `<link rel="stylesheet" href="${CSS_TOKENS_URL}">`}
    <link rel="stylesheet" href="/assets/css/benetrip-base.css">
    ${CSS_TOKENS || CSS_HOME ? `<style>\n${CSS_TOKENS || ''}\n${CSS_HOME || ''}\n    </style>` : ''}
    ${CSS_HOME ? '' : `<link rel="stylesheet" href="${CSS_HOME_URL}">`}

    <script>
        window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    </script>
    <script defer src="/_vercel/insights/script.js"></script>
    <script src="/assets/js/pwa.js" defer></script>
</head>
<body>
    <div id="benetrip-header-root"></div>

    <main>
${renderTopo({ origem, cidade, faixa, fala })}
${renderFaixa({ origem, cidade, faixa, credito })}
${renderFeriados({ cidade, feriados })}
${renderEntradas(origem)}
    </main>

${renderRodape(origem, ano)}

    <script id="home-dados" type="application/json">${jsonLdSafe({
        origem: { codigo: origem.codigo, nome: origem.nome, slug: origem.slug },
        cidades: cidades.map((c) => ({ codigo: c.codigo, nome: c.nome, estado: c.estado, slug: c.slug })),
        aeroportosExtras: AEROPORTOS_EXTRAS,
    })}</script>

    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" defer></script>
    <script src="/assets/js/benetrip-auth.js" defer></script>
    <script src="/assets/js/benetrip-login-modal.js" defer></script>
    <script src="/assets/js/benetrip-header.js" defer></script>
    <script src="/assets/js/benetrip-analytics.js" defer></script>
    <script src="/assets/js/benetrip-places.js" defer></script>
    <script src="/assets/js/benetrip-origens.js" defer></script>
    <script src="/assets/js/home-page.js" defer></script>
</body>
</html>`;
}

// ============================================================
// 1. TOPO
// ============================================================
function renderTopo({ origem, cidade, faixa, fala }) {
    const oferta = faixa[0] || null;
    const balao = fala && oferta ? `
            <a class="home-balao" href="${escapeHtml(hrefVoo(origem, oferta))}" target="_blank" rel="noopener nofollow" data-aeroporto="${escapeHtml(String(oferta.aeroporto).toUpperCase())}" data-posicao="balao">
                <img class="home-balao-foto" src="${escapeHtml(oferta.imagem)}" alt="" width="72" height="72" fetchpriority="high">
                <span class="home-balao-texto">
                    Farejei <strong>${escapeHtml(fala.nome)}</strong> por <strong>${escapeHtml(fala.preco)}</strong> ida e volta${fala.periodo ? `, ${escapeHtml(fala.periodo).replace('→', '&rarr;')}` : ''}.${fala.detalhe ? ` ${escapeHtml(fala.detalhe)}` : ''}
                    <span class="home-balao-cta">Ver no Google Flights</span>
                </span>
            </a>` : '';

    return `
        <section class="home-topo" aria-labelledby="home-titulo">
            <div class="home-topo-inner">
                <h1 id="home-titulo" class="home-titulo">Pra onde dá pra ir saindo de <span class="home-titulo-cidade">${cidade}</span>?</h1>

                <div class="home-tripinha${balao ? '' : ' home-tripinha-sem-balao'}">
                    <img class="home-tripinha-img" src="${TRIPINHA_256}" srcset="${TRIPINHA_256} 256w, ${TRIPINHA_512} 512w" sizes="(min-width: 900px) 176px, 96px" alt="Tripinha, a mascote da Benetrip" width="176" height="176">
                    ${balao}
                </div>

                <div class="home-acoes">
                    <form class="home-origem" action="${hrefDestinosBaratos(origem)}" method="get" role="search" autocomplete="off">
                        <label class="home-origem-rotulo" for="home-origem-input">Saindo de outra cidade?</label>
                        <div class="home-origem-campo">
                            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                            <input id="home-origem-input" type="text" placeholder="Digite uma cidade ou aeroporto" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="home-origem-lista">
                        </div>
                        <ul class="home-origem-lista" id="home-origem-lista" role="listbox" hidden></ul>
                        <p class="home-origem-aviso" id="home-origem-aviso" role="status" aria-live="polite" hidden></p>
                    </form>
                    <div class="home-ctas">
                        <a class="home-cta home-cta-primario" href="${hrefDestinosBaratos(origem)}">Ver destinos baratos</a>
                        <a class="home-cta home-cta-secundario" href="/descobrir-destinos?origem=${escapeHtml(origem.codigo)}">Descobrir meu destino</a>
                    </div>
                    <div class="home-continuar" id="home-continuar" hidden></div>
                </div>
            </div>
        </section>`;
}

// ============================================================
// 2. FAIXA DE BARATOS
// ============================================================
function renderFaixa({ origem, cidade, faixa, credito }) {
    if (faixa.length === 0) return '';
    const cards = faixa.map((d, i) => {
        const selo = seloQueda(d);
        const periodo = fmtPeriodo(d.data_ida, d.data_volta);
        return `
                <li class="hc-item">
                    <a class="hc-card" href="${escapeHtml(hrefVoo(origem, d))}" target="_blank" rel="noopener nofollow" data-aeroporto="${escapeHtml(String(d.aeroporto).toUpperCase())}" data-posicao="${i + 1}">
                        <span class="hc-foto">
                            <img src="${escapeHtml(d.imagem)}" alt="" width="400" height="270" ${i === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">
                            ${selo ? `<span class="hc-queda" title="Abaixo da média recente de preço">&darr; ${escapeHtml(selo)}</span>` : ''}
                        </span>
                        <span class="hc-info">
                            <span class="hc-nome">${escapeHtml(d.nome)}</span>
                            ${d.internacional ? `<span class="hc-pais">${escapeHtml(d.pais)}</span>` : ''}
                            ${periodo ? `<span class="hc-datas">${escapeHtml(periodo).replace('→', '&rarr;')}</span>` : ''}
                            <span class="hc-preco"><span class="hc-preco-rotulo">ida e volta</span> R$ ${fmt(d.preco)}</span>
                        </span>
                    </a>
                </li>`;
    }).join('');

    return `
        <section class="home-secao home-faixa" aria-labelledby="home-faixa-titulo">
            <div class="home-secao-inner">
                <div class="home-secao-cabeca">
                    <h2 id="home-faixa-titulo">Baratos saindo de ${cidade}${credito?.hoje ? ' hoje' : ''}</h2>
                    ${credito ? `<p class="home-credito">${credito.total} destinos monitorados${credito.hoje ? ' hoje' : ''}${credito.quando ? ` &middot; ${escapeHtml(credito.quando)}` : ''} &middot; grátis</p>` : ''}
                </div>
                <ul class="hc-lista">${cards}
                </ul>
                <p class="home-nota">Preços de ida e volta da última coleta. Podem mudar até a conclusão da reserva.</p>
                <a class="home-ver-todos" href="${hrefDestinosBaratos(origem)}">Ver todos os destinos saindo de ${cidade}</a>
            </div>
        </section>`;
}

// ============================================================
// 3. PRÓXIMOS FERIADOS
// ============================================================
function renderFeriados({ cidade, feriados }) {
    if (feriados.length === 0) return '';
    const cards = feriados.map((f) => `
                <li>
                    <a class="hf-card" href="${escapeHtml(f.href)}" data-janela="${escapeHtml(f.id)}">
                        <span class="hf-quando">em ${f.diasAte} dia${f.diasAte === 1 ? '' : 's'}</span>
                        <span class="hf-nome">${escapeHtml(f.nome)}</span>
                        <span class="hf-datas">${escapeHtml(f.datas)} &middot; ${f.noites} noite${f.noites === 1 ? '' : 's'} &middot; ${escapeHtml(f.folga)}</span>
                        <span class="hf-preco">a partir de <strong>R$ ${fmt(f.aPartirDe)}</strong></span>
                        <span class="hf-cta">Ver voos do feriado</span>
                    </a>
                </li>`).join('');

    return `
        <section class="home-secao home-feriados" aria-labelledby="home-feriados-titulo">
            <div class="home-secao-inner">
                <div class="home-secao-cabeca">
                    <h2 id="home-feriados-titulo">Próximos feriados saindo de ${cidade}</h2>
                    <p class="home-credito">Ida e volta nas datas do feriado, pelo menor preço entre os destinos recomendados.</p>
                </div>
                <ul class="hf-lista">${cards}
                </ul>
            </div>
        </section>`;
}

// ============================================================
// 4. TRÊS ENTRADAS, POR MOMENTO DA VIAGEM
// ============================================================
function renderEntradas(origem) {
    const entradas = [
        {
            titulo: 'Não sei pra onde ir',
            frase: 'Conte seu orçamento e seu jeito de viajar, ou veja o que está barato agora.',
            links: [
                ['/descobrir-destinos', 'Descobrir meu destino'],
                [hrefDestinosBaratos(origem), 'Destinos Baratos'],
                [hrefEscapadas(origem), 'Escapadas de fim de semana e feriado'],
                ['/todos-destinos', 'Todos os Destinos'],
            ],
        },
        {
            titulo: 'Sei o destino',
            frase: 'Descubra a data mais barata, compare combinações e acompanhe a rota de sempre.',
            links: [
                ['/voos-baratos', 'Voos Baratos: o período mais barato'],
                ['/comparar-voos', 'Comparar Voos'],
                ['/vai-e-vem', 'Vai e Vem: a rota de sempre'],
                ['/voos', 'Busca de Voos'],
            ],
        },
        {
            titulo: 'Já vou viajar',
            frase: 'Monte o roteiro dia a dia, com passeios e dicas da Tripinha.',
            links: [['/roteiro-viagem', 'Roteiro de Viagem']],
        },
    ];
    const cards = entradas.map((e) => `
                <li class="he-card">
                    <h3>${escapeHtml(e.titulo)}</h3>
                    <p>${escapeHtml(e.frase)}</p>
                    <ul class="he-links">
                        ${e.links.map(([href, txt]) => `<li><a href="${escapeHtml(href)}">${escapeHtml(txt)}</a></li>`).join('\n                        ')}
                    </ul>
                </li>`).join('');

    return `
        <section class="home-secao home-entradas" aria-labelledby="home-entradas-titulo">
            <div class="home-secao-inner">
                <div class="home-secao-cabeca">
                    <h2 id="home-entradas-titulo">Em que momento da viagem você está?</h2>
                </div>
                <ul class="he-lista">${cards}
                </ul>
            </div>
        </section>`;
}

// ============================================================
// 5. RODAPÉ
// ============================================================
function renderRodape(origem, ano) {
    const ferramentas = [
        ['/descobrir-destinos', 'Descobrir Destinos'],
        [hrefDestinosBaratos(origem), 'Destinos Baratos'],
        [hrefEscapadas(origem), 'Escapadas'],
        ['/todos-destinos', 'Todos os Destinos'],
        ['/voos-baratos', 'Voos Baratos'],
        ['/comparar-voos', 'Comparar Voos'],
        ['/vai-e-vem', 'Vai e Vem'],
        ['/voos', 'Busca de Voos'],
        ['/roteiro-viagem', 'Roteiro de Viagem'],
    ];
    const lista = (itens) => itens.map(([href, txt, ext]) =>
        `<li><a href="${escapeHtml(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${escapeHtml(txt)}</a></li>`).join('');
    return `
    <footer class="home-rodape">
        <div class="home-rodape-inner">
            <nav class="home-rodape-col" aria-label="Ferramentas">
                <h2>Ferramentas</h2>
                <ul>${lista(ferramentas)}</ul>
            </nav>
            <nav class="home-rodape-col" aria-label="Sobre a Benetrip">
                <h2>Benetrip</h2>
                <ul>${lista([['/quemsomos', 'Quem Somos'], ['/perguntasfrequentes', 'Perguntas Frequentes'], ['https://www.instagram.com/benetrip.oficial/', 'Instagram', true]])}</ul>
            </nav>
            <nav class="home-rodape-col" aria-label="Políticas">
                <h2>Políticas</h2>
                <ul>${lista([['/termos', 'Termos de Uso'], ['/privacidade', 'Privacidade'], ['/cookies', 'Cookies']])}</ul>
            </nav>
        </div>
        <p class="home-rodape-base">&copy; ${escapeHtml(ano)} Benetrip. Feito com carinho pela Tripinha.</p>
    </footer>`;
}
