/**
 * Vercel Edge Middleware v2.0 - Home por cidade + Prerendering com Prerender.io
 *
 * v2.0 — A home ("/") passa a ser renderizada no servidor por
 *        api/home-page.js. O middleware lê a cidade do visitante
 *        (header x-vercel-ip-city, só para IP no Brasil), associa a uma das
 *        30 origens com snapshot e reescreve para /api/home-page?origem=XXX.
 *        A cidade vai na query para o CDN guardar uma cópia por origem.
 *        Sem cidade reconhecida: São Paulo. Bots recebem o mesmo HTML
 *        (já completo), sem passar pelo Prerender.io.
 *
 * 0. HOME: ver v2.0 acima.
 *
 * COMO FUNCIONA:
 * ==============
 *
 * 1. DETECÇÃO DE BOT: Analisa o User-Agent para identificar crawlers
 *
 * 2. SE FOR UM USUÁRIO NORMAL: Passa direto, sem alteração
 *
 * 3. SE FOR UM CRAWLER (Googlebot, etc.):
 *    a) Redireciona a requisição para o Prerender.io
 *    b) O Prerender.io abre a página num Chrome headless
 *    c) Espera o JavaScript executar e renderizar todo o conteúdo
 *    d) Devolve o HTML completo e estático para o crawler
 *    e) O crawler vê TUDO: cards de destinos, resultados de voos, etc.
 *
 * 4. CACHE: O Prerender.io mantém cache das páginas renderizadas,
 *    então a segunda visita do Googlebot é instantânea
 *
 * CONFIGURAÇÃO:
 * - Token do Prerender.io deve estar na variável de ambiente PRERENDER_TOKEN
 *   no painel da Vercel (Settings > Environment Variables)
 * - Ou diretamente no .env local para testes
 */

import { origemDoVisitante, origemPorCodigo, ORIGEM_PADRAO } from './api/_lib/origem-detectada.js';

// Lista de User-Agents de crawlers conhecidos
const BOT_AGENTS = [
  'googlebot',
  'bingbot',
  'slurp',         // Yahoo
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'facebot',       // Facebook
  'facebookexternalhit',
  'twitterbot',
  'linkedinbot',
  'whatsapp',
  'telegrambot',
  'applebot',
  'semrushbot',
  'ahrefsbot',
  'mj12bot',
  'dotbot',
  'petalbot',
  'gptbot',
  'claudebot'
];

// Rotas que devem ser ignoradas pelo middleware (não são páginas HTML)
const IGNORE_PATTERNS = [
  '/api/',
  '/assets/',
  '/_vercel/',
  '/favicon',
  '.js',
  '.css',
  '.png',
  '.jpg',
  '.svg',
  '.ico',
  '.json',
  '.xml',
  '.txt',
  '.webmanifest',
  // /destinos-baratos já é renderizada no servidor (api/destinos-baratos-page.js)
  // com conteúdo completo pra bots, sem precisar do Prerender.io.
  '/destinos-baratos'
];

/**
 * Verifica se o User-Agent é de um bot/crawler
 */
function isBot(userAgent) {
  if (!userAgent) return false;
  var ua = userAgent.toLowerCase();
  return BOT_AGENTS.some(function (bot) {
    return ua.indexOf(bot) !== -1;
  });
}

/**
 * Verifica se a rota deve ser processada pelo middleware
 */
function shouldProcess(pathname) {
  return !IGNORE_PATTERNS.some(function (pattern) {
    return pathname.indexOf(pattern) !== -1;
  });
}

/**
 * Busca a página pré-renderizada no Prerender.io
 *
 * O Prerender.io funciona assim:
 * 1. Recebe a URL da sua página
 * 2. Abre num Chrome headless (navegador sem tela)
 * 3. Espera o JavaScript executar completamente
 * 4. Captura o HTML final (com todo o conteúdo renderizado)
 * 5. Devolve esse HTML estático
 *
 * Para o Googlebot, é como se a página fosse 100% HTML estático!
 */
async function getPrerenderedPage(url, token) {
  var prerenderUrl = 'https://service.prerender.io/' + url;

  var response = await fetch(prerenderUrl, {
    headers: {
      'X-Prerender-Token': token
    },
    redirect: 'follow'
  });

  if (!response.ok) {
    // Se o Prerender.io falhar, retorna null para servir a página normal
    return null;
  }

  var html = await response.text();

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Prerender': 'true',
      'X-Robots-Tag': 'index, follow',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'Vary': 'User-Agent'
    }
  });
}

/**
 * Edge Middleware principal
 * Executa no Edge Runtime da Vercel (rápido, global)
 */
/**
 * Home: escolhe a origem e reescreve para a função SSR.
 * ?origem=XXX (código válido) tem prioridade, útil para conferir outra cidade.
 */
function rewriteHome(request, url) {
  var pedida = origemPorCodigo(url.searchParams.get('origem'));
  var detectada = origemDoVisitante({
    cidade: request.headers.get('x-vercel-ip-city'),
    pais: request.headers.get('x-vercel-ip-country')
  });
  var codigo = (pedida || detectada || { codigo: ORIGEM_PADRAO }).codigo;
  var destino = new URL('/api/home-page?origem=' + codigo, url.origin);
  return new Response(null, {
    headers: { 'x-middleware-rewrite': destino.toString() }
  });
}

export default async function middleware(request) {
  var url = new URL(request.url);
  var pathname = url.pathname;

  if (pathname === '/') {
    return rewriteHome(request, url);
  }

  // Ignora rotas que não são páginas HTML
  if (!shouldProcess(pathname)) {
    return;  // Passa direto sem modificação
  }

  var userAgent = request.headers.get('user-agent') || '';
  var isCrawler = isBot(userAgent);

  if (isCrawler) {
    // Pega o token do Prerender.io das variáveis de ambiente
    var token = process.env.PRERENDER_TOKEN;

    if (token) {
      // Monta a URL limpa (sem extensão .html) — as rotas do vercel.json
      // servem os arquivos HTML a partir das URLs canônicas sem extensão
      var pageUrl = url.origin + pathname;

      // Tenta buscar a versão pré-renderizada
      var prerendered = await getPrerenderedPage(pageUrl, token);
      if (prerendered) {
        return prerendered;
      }
    }

    // Fallback: se não tem token ou Prerender.io falhou, passa direto
    // (não retornar Response vazia — isso serviria HTML em branco ao crawler)
    return;
  }

  // Para usuários normais: não faz nada, deixa passar
  return;
}

/**
 * Configuração: em quais rotas o middleware deve executar
 * Exclui assets e APIs para melhor performance
 */
export var config = {
  matcher: [
    '/((?!api|_next|_vercel|assets|.*\\.).*)'
  ]
};
