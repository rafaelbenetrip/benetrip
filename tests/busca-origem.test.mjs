// Busca de cidade das páginas de preço (fase 3): escolha só por itens da
// lista, aeroportos do mundo ao vivo, limite diário da busca em tempo real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { carregarCidades, carregarAeroportosExtras } from '../api/_lib/discovery-shared.js';
import { verificarERegistrar, limitesDe, hashIp, diaBrasilia, LIMITES_PADRAO } from '../api/_lib/limite-ao-vivo.js';

const require = createRequire(import.meta.url);
const O = require('../public/assets/js/benetrip-origens.js');

const base = { cidades: carregarCidades(), extras: carregarAeroportosExtras() };

// Formato do BenetripPlaces.mapPlace
const aeroporto = (code, cidade, nome, pais = 'Brasil', countryCode = 'BR') => ({
    code, type: 'airport', isAggregate: false, name: cidade, label: `${cidade} · ${nome}`,
    airportName: nome, country: pais, countryCode, state: null,
});
const agregador = (code, nome, pais = 'Brasil', countryCode = 'BR') => ({
    code, type: 'city', isAggregate: true, name: nome, label: `${nome} · todos os aeroportos`,
    airportName: null, country: pais, countryCode, state: null,
});

// ---------------- sugestões locais ----------------
test('cidades com preços diários aparecem pelo nome, sem acento, ou pelo código', () => {
    assert.deepEqual(O.sugestoesLocais('campi', base).map((s) => s.codigo), ['VCP']);
    assert.deepEqual(O.sugestoesLocais('SAO PAU', base).map((s) => s.codigo)[0], 'GRU');
    assert.deepEqual(O.sugestoesLocais('fln', base).map((s) => s.codigo), ['FLN']);
    assert.deepEqual(O.sugestoesLocais('c', base), [], 'menos de 2 letras não sugere');
});

test('Congonhas e Santos Dumont aparecem pelo nome do aeroporto', () => {
    const [cgh] = O.sugestoesLocais('congonhas', base);
    assert.equal(cgh.tipo, 'extra');
    assert.equal(cgh.codigo, 'CGH');
    assert.equal(cgh.cidade, 'GRU');
    assert.equal(O.sugestoesLocais('santos dumont', base)[0].codigo, 'SDU');
});

// ---------------- resolução do lugar escolhido ----------------
test('aeroporto com página vai para a página diária (Viracopos -> Campinas)', () => {
    const r = O.resolverLugar(aeroporto('VCP', 'Campinas', 'Viracopos'), base);
    assert.equal(r.tipo, 'diario');
    assert.equal(r.slug, 'campinas');
});

test('código de cidade brasileira com vários aeroportos vai para a página diária', () => {
    assert.equal(O.resolverLugar(agregador('SAO', 'São Paulo'), base).codigo, 'GRU');
    assert.equal(O.resolverLugar(agregador('RIO', 'Rio de Janeiro'), base).codigo, 'GIG');
    assert.equal(O.resolverLugar(agregador('BHZ', 'Belo Horizonte'), base).codigo, 'CNF');
});

test('Congonhas escolhido no autocomplete é aeroporto extra, não busca ao vivo', () => {
    const r = O.resolverLugar(aeroporto('CGH', 'São Paulo', 'Congonhas'), base);
    assert.equal(r.tipo, 'extra');
    assert.equal(r.cidade, 'GRU');
});

test('aeroporto sem preços diários vira busca ao vivo com país de origem', () => {
    const r = O.resolverLugar(aeroporto('UDI', 'Uberlândia', 'Ten. Cel. Aviador César Bombonato'), base);
    assert.deepEqual(
        { tipo: r.tipo, codigo: r.codigo, codigoBusca: r.codigoBusca, nome: r.nome, pais: r.pais, codigoPais: r.codigoPais },
        { tipo: 'ao-vivo', codigo: 'UDI', codigoBusca: 'UDI', nome: 'Uberlândia', pais: 'Brasil', codigoPais: 'BR' },
    );
});

test('aeroporto do mundo vira busca ao vivo; agregador usa o código de busca informado', () => {
    const lis = O.resolverLugar(aeroporto('LIS', 'Lisboa', 'Humberto Delgado', 'Portugal', 'PT'), base);
    assert.equal(lis.tipo, 'ao-vivo');
    assert.equal(lis.codigoPais, 'PT');
    const lon = O.resolverLugar(agregador('LON', 'Londres', 'Reino Unido', 'GB'), { ...base, codigoBusca: '/m/04jpl' });
    assert.equal(lon.codigo, 'LON');
    assert.equal(lon.codigoBusca, '/m/04jpl');
});

test('escapadas: aeroporto fora do Brasil não vira opção', () => {
    const r = O.resolverLugar(aeroporto('LIS', 'Lisboa', 'Humberto Delgado', 'Portugal', 'PT'), { ...base, soBrasil: true });
    assert.equal(r.tipo, 'fora-do-brasil');
    const s = O.montarSugestoes([], [aeroporto('LIS', 'Lisboa', 'Humberto Delgado', 'Portugal', 'PT')], { ...base, soBrasil: true });
    assert.deepEqual({ d: s.diarios.length, v: s.aoVivo.length, f: s.foraDoBrasil }, { d: 0, v: 0, f: 1 });
});

test('lugar sem código de 3 letras é descartado', () => {
    assert.equal(O.resolverLugar({ code: 'campi', name: 'campi' }, base), null);
    assert.equal(O.resolverLugar(null, base), null);
});

test('sugestões não repetem destino entre a lista local e o autocomplete', () => {
    const locais = O.sugestoesLocais('campinas', base);
    const s = O.montarSugestoes(locais, [
        aeroporto('VCP', 'Campinas', 'Viracopos'),
        agregador('SAO', 'São Paulo'),
        aeroporto('GRU', 'São Paulo', 'Guarulhos'),
        aeroporto('CPQ', 'Campinas', 'Amarais'),
    ], base);
    assert.deepEqual(s.diarios.map((x) => x.codigo), ['VCP', 'GRU']);
    assert.deepEqual(s.aoVivo.map((x) => x.codigo), ['CPQ']);
});

test('Miami: cidade inteira e aeroporto sozinho são opções separadas', () => {
    // Mesmo codigoBuscaDe da home e do Destinos Baratos (BenetripPlaces.toLegacy)
    const kgmid = { MIA: '/m/0f2v0' };
    const opts = { ...base, codigoBuscaDe: (p) => (p.isAggregate && kgmid[p.code]) || p.code };
    const s = O.montarSugestoes([], [
        agregador('MIA', 'Miami', 'Estados Unidos', 'US'),
        aeroporto('MIA', 'Miami', 'Aeroporto Internacional de Miami', 'Estados Unidos', 'US'),
        aeroporto('FLL', 'Fort Lauderdale', 'Fort Lauderdale-Hollywood', 'Estados Unidos', 'US'),
    ], opts);
    assert.deepEqual(s.aoVivo.map((x) => [x.codigo, x.codigoBusca]),
        [['MIA', '/m/0f2v0'], ['MIA', 'MIA'], ['FLL', 'FLL']]);
});

test('home passa o código de busca e marca a cidade inteira no link (&todos=1)', () => {
    const home = readFileSync(new URL('../public/assets/js/home-page.js', import.meta.url), 'utf-8');
    assert.match(home, /codigoBuscaDe:/);
    assert.match(home, /montarSugestoes\(locais, lugares, opcoesBusca\)/);
    assert.match(home, /s\.codigoBusca !== s\.codigo\) q\.set\('todos', '1'\)/);
    const pagina = readFileSync(new URL('../public/assets/js/discovery-page.js', import.meta.url), 'utf-8');
    assert.match(pagina, /q\.get\('todos'\) === '1' \? window\.BenetripPlaces\?\.CITY_GROUPS/);
    assert.match(pagina, /discovery_live_\$\{this\.state\.origemBusca \|\| origem\}/);
});

test('busca ao vivo: 404 é "sem voos", outro erro é "não respondeu", e a tela anterior some', () => {
    const pagina = readFileSync(new URL('../public/assets/js/discovery-page.js', import.meta.url), 'utf-8');
    assert.match(pagina, /response\.status === 404\) \{\s*\/\/ O servidor respondeu/);
    assert.match(pagina, /Não encontrei voos saindo de/);
    assert.match(pagina, /não respondeu agora\. Tente de novo em alguns minutos/);
    assert.doesNotMatch(pagina, /Erro ao buscar destinos de/);
    const vazio = pagina.slice(pagina.indexOf('    mostrarVazio(mensagem) {'));
    assert.match(vazio.slice(0, 600), /this\.esconderResultados\(\)/);
    assert.match(vazio.slice(0, 600), /this\.state\.destinos = \[\]/);
    const esconder = pagina.slice(pagina.indexOf('    esconderResultados() {'), pagina.indexOf('    mostrarLoading(msg) {'));
    for (const id of ['tripinha-insight-bar', 'quedas-section', 'tripinha-pick-section', 'destinations-section']) {
        assert.ok(esconder.includes(`'${id}'`), id);
    }
    assert.match(esconder, /stats-bar[\s\S]*innerHTML = ''/);
});

// ---------------- páginas carregam os scripts na ordem certa ----------------
for (const arquivo of ['destinos-baratos-page.js', 'escapadas-page.js']) {
    test(`${arquivo} carrega autocomplete e origens antes do JS da página`, () => {
        const src = readFileSync(new URL(`../api/${arquivo}`, import.meta.url), 'utf-8');
        const pos = (s) => src.indexOf(s);
        const pagina = arquivo.startsWith('destinos') ? '/assets/js/discovery-page.js' : '/assets/js/escapadas-page.js';
        assert.ok(pos('/assets/js/benetrip-places.js') > 0);
        assert.ok(pos('/assets/js/benetrip-places.js') < pos('/assets/js/benetrip-origens.js'));
        assert.ok(pos('/assets/js/benetrip-origens.js') < pos(pagina));
        assert.match(src, /aeroportosExtras: carregarAeroportosExtras\(\)/);
    });
}

// ---------------- limite da busca ao vivo ----------------
const ENV = {
    NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'chave',
    CRON_SECRET: 'sal',
};
const req = { headers: { 'x-forwarded-for': '200.1.2.3, 10.0.0.1' } };

// Supabase falso: contagem por IP e total, e registro das inserções
function supabaseFalso({ doIp = 0, doDia = 0, falha = false } = {}) {
    const chamadas = [];
    const fetchImpl = async (url, opts = {}) => {
        chamadas.push({ url, method: opts.method, body: opts.body });
        if (falha) return new Response('erro', { status: 500 });
        if (opts.method === 'HEAD') {
            const n = url.includes('ip_hash=') ? doIp : doDia;
            return new Response(null, { status: 200, headers: { 'content-range': `*/${n}` } });
        }
        return new Response(null, { status: 201 });
    };
    return { chamadas, fetchImpl };
}

test('abaixo do limite, a busca passa e é registrada sem o IP', async () => {
    const { chamadas, fetchImpl } = supabaseFalso({ doIp: 3, doDia: 50 });
    const r = await verificarERegistrar({ pagina: 'destinos-baratos', req, origem: 'UDI', env: ENV, fetchImpl });
    assert.deepEqual(r, { permitido: true, contado: true });
    const post = chamadas.find((c) => c.method === 'POST');
    const corpo = JSON.parse(post.body);
    assert.equal(corpo.pagina, 'destinos-baratos');
    assert.equal(corpo.origem, 'UDI');
    assert.equal(corpo.ip_hash, hashIp('200.1.2.3', 'sal'));
    assert.ok(!post.body.includes('200.1.2.3'), 'IP não pode ser gravado');
});

test('no limite por IP ou no total do dia, a busca é barrada sem registro', async () => {
    const porIp = supabaseFalso({ doIp: LIMITES_PADRAO['destinos-baratos'].porIp });
    const r1 = await verificarERegistrar({ pagina: 'destinos-baratos', req, env: ENV, fetchImpl: porIp.fetchImpl });
    assert.deepEqual(r1, { permitido: false, motivo: 'ip', contado: false });
    assert.ok(!porIp.chamadas.some((c) => c.method === 'POST'));

    const total = supabaseFalso({ doDia: LIMITES_PADRAO.escapadas.total });
    const r2 = await verificarERegistrar({ pagina: 'escapadas', req, env: ENV, fetchImpl: total.fetchImpl });
    assert.equal(r2.motivo, 'total');
});

test('Supabase fora do ar ou sem configuração não derruba a busca', async () => {
    const { fetchImpl } = supabaseFalso({ falha: true });
    assert.deepEqual(await verificarERegistrar({ pagina: 'escapadas', req, env: ENV, fetchImpl }), { permitido: true, contado: false });
    assert.deepEqual(await verificarERegistrar({ pagina: 'escapadas', req, env: {}, fetchImpl }), { permitido: true, contado: false });
});

test('limites ajustáveis por variável de ambiente', () => {
    assert.deepEqual(limitesDe('destinos-baratos', {}), LIMITES_PADRAO['destinos-baratos']);
    assert.deepEqual(
        limitesDe('destinos-baratos', { LIMITE_AO_VIVO_DESTINOS_BARATOS_IP: '3', LIMITE_AO_VIVO_DESTINOS_BARATOS_TOTAL: 'x' }),
        { porIp: 3, total: LIMITES_PADRAO['destinos-baratos'].total },
    );
    assert.equal(limitesDe('escapadas', { LIMITE_AO_VIVO_ESCAPADAS_TOTAL: '0' }).total, 0);
});

test('o dia da contagem é o de Brasília', () => {
    assert.equal(diaBrasilia(new Date('2026-12-21T02:00:00Z')), '2026-12-20');
    assert.equal(diaBrasilia(new Date('2026-12-21T03:00:00Z')), '2026-12-21');
});

// ---------------- /api/search-destinations ----------------
async function chamarBusca(body) {
    const { default: handler } = await import('../api/search-destinations.js');
    let status = 200; let json = null;
    const res = { setHeader() {}, status(c) { status = c; return this; }, json(j) { json = j; return this; }, end() { return this; } };
    await handler({ method: 'POST', headers: { 'x-forwarded-for': '200.1.2.3' }, body }, res);
    return { status, json };
}

test('busca ao vivo de /destinos-baratos acima do limite responde 429', async (t) => {
    const antes = { ...process.env };
    const fetchOriginal = globalThis.fetch;
    t.after(() => { process.env = antes; globalThis.fetch = fetchOriginal; });
    Object.assign(process.env, ENV);
    delete process.env.SEARCHAPI_KEY;
    globalThis.fetch = supabaseFalso({ doIp: 999, doDia: 999 }).fetchImpl;

    const { status, json } = await chamarBusca({ origem: 'UDI', fonte: 'destinos-baratos' });
    assert.equal(status, 429);
    assert.equal(json.error, 'limite');

    // Outras ferramentas (sem fonte) não passam pelo limite
    const outra = await chamarBusca({ origem: 'UDI' });
    assert.notEqual(outra.status, 429);
});
