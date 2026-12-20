// Testes da nova home (api/_lib/home-shared.js, api/_lib/origem-detectada.js,
// middleware.js, api/sugestao-origem.js e api/home-page.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { ORIGENS, AEROPORTOS_EXTRAS, origemPorCidade, origemDoVisitante, normalizarCidade } from '../api/_lib/origem-detectada.js';
import {
    selecionarFaixa, falaDoBalao, feriadosDaHome, credibilidade, segundosDeCache, textoFolga,
} from '../api/_lib/home-shared.js';
import { slugify } from '../api/_lib/discovery-shared.js';
import middleware from '../middleware.js';
import { montarSugestao } from '../api/sugestao-origem.js';
import homePage from '../api/home-page.js';

const IMG = 'https://encrypted-tbn0.gstatic.com/x.jpg';
function dest(nome, preco, extra = {}) {
    return {
        nome, preco, pais: 'Brasil', aeroporto: extra.aeroporto || 'AAA', imagem: IMG,
        data_ida: '2027-02-01', data_volta: '2027-02-08', estilos: ['cidade'], internacional: false,
        variacao: null, ...extra,
    };
}
const queda = (pct, dif = -100, dias = 7) => ({ direcao: 'desceu', percentual: -pct, diferenca: dif, referencia: 'media', dias });

test('origens da home espelham api/data/brazilian-airports.json', () => {
    const json = JSON.parse(readFileSync(new URL('../api/data/brazilian-airports.json', import.meta.url), 'utf-8'));
    const esperado = json.cidades.map((c) => ({ codigo: c.codigo, nome: c.nome, estado: c.estado, slug: slugify(c.nome) }));
    assert.deepEqual(ORIGENS, esperado);
    const extras = json.aeroportos_extras.map((a) => ({ codigo: a.codigo, nome: a.nome, aeroporto: a.aeroporto, cidade: a.cidade, estado: a.estado }));
    assert.deepEqual(AEROPORTOS_EXTRAS, extras);
});

test('cidade do header vira origem, com ou sem acento e codificada', () => {
    assert.equal(origemPorCidade('S%C3%A3o%20Paulo')?.codigo, 'GRU');
    assert.equal(origemPorCidade('Sao Paulo')?.codigo, 'GRU');
    assert.equal(origemPorCidade('FLORIANÓPOLIS')?.codigo, 'FLN');
    assert.equal(origemPorCidade('Bel%C3%A9m')?.codigo, 'BEL');
    assert.equal(normalizarCidade('Foz do Iguaçu'), 'foz do iguacu');
});

test('cidade sem snapshot ou fora do Brasil não vira origem', () => {
    assert.equal(origemPorCidade('Guarulhos'), null);
    assert.equal(origemPorCidade(''), null);
    assert.equal(origemDoVisitante({ cidade: 'Natal', pais: 'ZA' }), null);
    assert.equal(origemDoVisitante({ cidade: 'Natal', pais: 'BR' })?.codigo, 'NAT');
});

test('faixa: lazer com queda primeiro, depois lazer por preço, depois turísticas', () => {
    const destinos = [
        dest('Ribeirão Preto', 332),
        dest('Rio de Janeiro', 360, { estilos: ['praia', 'cidade'], variacao: queda(37.7, -218) }),
        dest('Florianópolis', 367, { estilos: ['praia'] }),
        dest('Vitória', 490, { estilos: ['praia'], variacao: queda(8.9) }),
        dest('Lima', 1951, { pais: 'Peru', internacional: true, variacao: queda(8) }),
        dest('Belo Horizonte', 453),
        dest('Bonito', 832, { estilos: ['natureza'] }),
    ];
    const nomes = selecionarFaixa(destinos).map((d) => d.nome);
    assert.deepEqual(nomes, ['Rio de Janeiro', 'Vitória', 'Lima', 'Florianópolis', 'Bonito', 'Belo Horizonte']);
});

test('faixa: rota de negócio só completa até 6 e cidade não se repete', () => {
    const destinos = [
        dest('Rio de Janeiro', 360, { aeroporto: 'SDU', estilos: ['praia'] }),
        dest('Rio de Janeiro', 380, { aeroporto: 'GIG', estilos: ['praia'] }),
        dest('Cabo Frio', 455, { estilos: ['praia'] }),
        dest('Ribeirão Preto', 332),
        dest('Joinville', 448),
        dest('Goiânia', 474),
        dest('Sinop', 819),
        dest('Rondonópolis', 565),
    ];
    const faixa = selecionarFaixa(destinos);
    assert.equal(faixa.length, 6);
    assert.equal(faixa.filter((d) => d.nome === 'Rio de Janeiro').length, 1);
    assert.deepEqual(faixa.slice(2).map((d) => d.nome), ['Ribeirão Preto', 'Joinville', 'Goiânia', 'Rondonópolis']);
});

test('faixa: destino sem foto, datas ou aeroporto não vira card', () => {
    const destinos = [
        dest('Florianópolis', 367, { estilos: ['praia'], imagem: null }),
        dest('Cabo Frio', 455, { estilos: ['praia'], data_volta: null }),
        dest('Bonito', 832, { estilos: ['natureza'], aeroporto: '' }),
        dest('Natal', 969, { estilos: ['praia'] }),
    ];
    assert.deepEqual(selecionarFaixa(destinos).map((d) => d.nome), ['Natal']);
    assert.deepEqual(selecionarFaixa([]), []);
});

test('balão usa o preço e a queda do próprio card', () => {
    const rio = dest('Rio de Janeiro', 360, { data_ida: '2027-02-25', data_volta: '2027-03-03', variacao: queda(37.7, -218, 7) });
    const fala = falaDoBalao(rio);
    assert.equal(fala.preco, 'R$ 360');
    assert.equal(fala.detalhe, 'Caiu R$ 218 em relação à média dos últimos 7 dias.');
    assert.equal(fala.periodo, '25 fev → 3 mar');
    assert.equal(falaDoBalao(dest('Natal', 969)).detalhe, null);
    assert.equal(falaDoBalao(null), null);
});

test('feriados: só janelas de feriado com snapshot e preço recomendável', () => {
    const janela = (id, data, folga, estende, snapshot) => ({
        id, categoria: 'feriado', rotuloDatas: '25 dez–27 dez', noites: 2,
        feriado: { nome: id, data, diasAte: 9, folga, estendeFimDeSemana: estende }, snapshot,
    });
    const snap = { destinos: [{ preco: 602, viabilidade: { nivel: 'boa' } }, { preco: 450, viabilidade: { nivel: 'inviavel' } }] };
    const lista = feriadosDaHome([
        janela('feriado-natal-2026', '2026-12-25', 0, true, snap),
        janela('feriado-carnaval-2027', '2027-02-09', 1, false, null),
        { id: 'fds-2026-12-18', categoria: 'fds', snapshot: snap },
    ], 'rio-de-janeiro');
    assert.equal(lista.length, 1);
    assert.equal(lista[0].aPartirDe, 602);
    assert.equal(lista[0].folga, 'sem folga');
    assert.equal(lista[0].href, '/escapadas/rio-de-janeiro?janela=feriado-natal-2026');
    assert.equal(feriadosDaHome([janela('feriado-natal-2026', '2026-12-25', 0, true, snap)], 'sao-paulo')[0].href, '/escapadas?janela=feriado-natal-2026');
});

test('texto de folga respeita o dia da semana', () => {
    assert.equal(textoFolga({ diaSemana: 5, folga: 0, estendeFimDeSemana: true }), 'sem folga');
    assert.equal(textoFolga({ diaSemana: 2, folga: 1, estendeFimDeSemana: false }), 'com 1 dia de folga');
    assert.equal(textoFolga({ diaSemana: 3, folga: 2, estendeFimDeSemana: false }), 'com 2 dias de folga');
    assert.equal(textoFolga({ diaSemana: 6, folga: 0, estendeFimDeSemana: false }), 'cai no fim de semana');
});

test('credibilidade usa total gravado e hora da coleta em Brasília', () => {
    const snap = { total_destinos: 50, created_at: '2026-12-16T06:00:30.06+00:00' };
    assert.deepEqual(credibilidade(snap, new Date('2026-12-16T15:00:00Z')), { total: 50, hoje: true, quando: 'atualizado às 3h' });
    const tarde = { total_destinos: 50, created_at: '2026-12-16T18:01:26Z' };
    assert.equal(credibilidade(tarde, new Date('2026-12-16T20:00:00Z')).quando, 'atualizado às 15h01');
    const ontem = credibilidade(snap, new Date('2026-12-17T12:00:00Z'));
    assert.equal(ontem.hoje, false);
    assert.equal(ontem.quando, 'atualizado em 16/12 às 3h');
    assert.equal(credibilidade(null), null);
});

test('cache não passa da meia-noite de Brasília', () => {
    assert.equal(segundosDeCache(new Date('2026-12-16T12:00:00Z')), 21600);
    // 23h30 em Brasília = 02h30 UTC do dia seguinte: faltam 30 min
    assert.equal(segundosDeCache(new Date('2026-12-17T02:30:00Z')), 1800);
});

// ------------------------------------------------------------
// Roteamento da home
// ------------------------------------------------------------
function pedir(url, headers = {}) {
    return middleware(new Request(url, { headers: { 'user-agent': 'Mozilla/5.0', ...headers } }));
}
const destinoDe = (r) => r && r.headers.get('x-middleware-rewrite');

test('middleware reescreve "/" para a home da cidade detectada', async () => {
    assert.equal(destinoDe(await pedir('https://benetrip.com.br/', { 'x-vercel-ip-city': 'Recife', 'x-vercel-ip-country': 'BR' })),
        'https://benetrip.com.br/api/home-page?origem=REC');
    assert.equal(destinoDe(await pedir('https://benetrip.com.br/', { 'x-vercel-ip-city': 'S%C3%A3o%20Lu%C3%ADs', 'x-vercel-ip-country': 'BR' })),
        'https://benetrip.com.br/api/home-page?origem=SLZ');
});

test('middleware: cidade fora da lista, fora do Brasil ou ausente vira São Paulo', async () => {
    for (const h of [{ 'x-vercel-ip-city': 'Guarulhos', 'x-vercel-ip-country': 'BR' }, { 'x-vercel-ip-city': 'Natal', 'x-vercel-ip-country': 'ZA' }, {}]) {
        assert.equal(destinoDe(await pedir('https://benetrip.com.br/', h)), 'https://benetrip.com.br/api/home-page?origem=GRU');
    }
});

test('middleware: ?origem= válido vale mais que o IP; inválido é ignorado; bot recebe o mesmo HTML', async () => {
    assert.equal(destinoDe(await pedir('https://benetrip.com.br/?origem=for', { 'x-vercel-ip-city': 'Recife', 'x-vercel-ip-country': 'BR' })),
        'https://benetrip.com.br/api/home-page?origem=FOR');
    assert.equal(destinoDe(await pedir('https://benetrip.com.br/?origem=XYZ&utm_source=ig')),
        'https://benetrip.com.br/api/home-page?origem=GRU');
    assert.equal(destinoDe(await pedir('https://benetrip.com.br/', { 'user-agent': 'Googlebot/2.1' })),
        'https://benetrip.com.br/api/home-page?origem=GRU');
});

test('middleware não mexe nas outras páginas para usuário comum', async () => {
    assert.equal(await pedir('https://benetrip.com.br/voos-baratos'), undefined);
});

test('sugestão do Descobrir: origem por código ou cidade, feriado do calendário do Escapadas', () => {
    const s = montarSugestao({ codigo: 'rec', hoje: '2026-12-16' });
    assert.deepEqual(s.origem, { codigo: 'REC', nome: 'Recife', estado: 'PE' });
    assert.deepEqual(s.feriado, { nome: 'Natal', data: '2026-12-25', ida: '2026-12-25', volta: '2026-12-27', noites: 2, folga: 0 });
    assert.equal(montarSugestao({ cidade: 'Belo%20Horizonte', pais: 'BR', hoje: '2026-12-16' }).origem.codigo, 'CNF');
    assert.equal(montarSugestao({ cidade: 'Guarulhos', pais: 'BR', hoje: '2026-12-16' }).origem, null);
    // 04/09/2026: Independência a 3 dias sai de cartaz, entra Aparecida
    assert.equal(montarSugestao({ hoje: '2026-09-04' }).feriado.nome, 'Nossa Senhora Aparecida');
});

test('home com Supabase fora do ar: 200, sem preço nenhum, cidade mantida e cache curto', async () => {
    const antes = { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY };
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:9';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'teste';
    const erroOriginal = console.error;
    console.error = () => {};
    try {
        const headers = {};
        let corpo = '', status = 200;
        const res = {
            setHeader: (k, v) => { headers[k] = v; },
            status(c) { status = c; return this; },
            send(b) { corpo = b; return this; },
            end(b) { if (b) corpo = b; return this; },
        };
        await homePage({ method: 'GET', query: { origem: 'REC' }, headers: {} }, res);
        assert.equal(status, 200);
        assert.match(headers['Cache-Control'], /s-maxage=60\b/);
        assert.match(corpo, /saindo de <span class="home-titulo-cidade">Recife<\/span>/);
        assert.ok(!/R\$ \d/.test(corpo), 'nenhum preço pode aparecer sem dado');
        assert.ok(!corpo.includes('<ul class="hc-lista"'));
        assert.ok(!corpo.includes('<ul class="hf-lista"'));
        assert.ok(!corpo.includes('class="home-balao"'));
        // Busca de origem igual à do Destinos Baratos: autocomplete antes do script da home
        const ordem = ['benetrip-places.js', 'benetrip-origens.js', 'home-page.js'].map((f) => corpo.indexOf(`/assets/js/${f}`));
        assert.ok(ordem.every((i, k) => i > 0 && (k === 0 || i > ordem[k - 1])), 'places e origens antes de home-page.js');
        assert.match(corpo, /"aeroportosExtras":\[\{"codigo":"CGH"/);
    } finally {
        console.error = erroOriginal;
        if (antes.url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = antes.url;
        if (antes.key === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = antes.key;
    }
});

// A Vercel compila as funções de api/ para CommonJS: import.meta.url chega
// vazio e new URL(x, import.meta.url) derruba o módulo ao carregar. Foi o que
// tirou a home do ar no primeiro deploy da fase 2.
test('nenhuma função em api/ (nem o middleware) usa import.meta', async () => {
    const { readdirSync, statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const raiz = new URL('..', import.meta.url).pathname;
    const arquivos = ['middleware.js'];
    const andar = (dir) => {
        for (const nome of readdirSync(join(raiz, dir))) {
            const rel = join(dir, nome);
            if (statSync(join(raiz, rel)).isDirectory()) { if (nome !== 'node_modules') andar(rel); }
            else if (/\.(m?js)$/.test(nome)) arquivos.push(rel);
        }
    };
    andar('api');
    for (const f of arquivos) {
        const codigo = readFileSync(join(raiz, f), 'utf8').replace(/^\s*\/\/.*$/gm, '');
        assert.ok(!/import\.meta/.test(codigo), `${f} usa import.meta`);
    }
});
