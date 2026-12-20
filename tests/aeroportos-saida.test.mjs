// Seletor "Aeroportos de saída" (fase 4): São Paulo (GRU, CGH, VCP), Rio
// (GIG, SDU) e Campinas (VCP + GRU, CGH) em /destinos-baratos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import {
    carregarCidades, grupoDaCidade, aeroportosMarcados, combinarDestinos, nomesDosAeroportos,
} from '../api/_lib/discovery-shared.js';

const require = createRequire(import.meta.url);
const O = require('../public/assets/js/benetrip-origens.js');
const Analytics = require('../public/assets/js/benetrip-analytics.js');

const cidade = (codigo) => carregarCidades().find((c) => c.codigo === codigo);
const dest = (nome, preco, extra = {}) => ({
    posicao: 0, nome, pais: 'Brasil', aeroporto: nome.slice(0, 3).toUpperCase(), preco, moeda: 'BRL',
    estilos: ['praia'], internacional: false, data_ida: '2027-02-01', data_volta: '2027-02-08', variacao: null, ...extra,
});

// ---------------- grupos ----------------
test('grupos de São Paulo, Rio e Campinas; BH e Recife sem seletor', () => {
    assert.deepEqual(grupoDaCidade(cidade('GRU')).aeroportos.map((a) => `${a.codigo}:${a.nome}`), ['GRU:Guarulhos', 'CGH:Congonhas', 'VCP:Viracopos']);
    assert.deepEqual(grupoDaCidade(cidade('GRU')).marcadosPadrao, ['GRU', 'CGH', 'VCP']);
    assert.deepEqual(grupoDaCidade(cidade('GIG')).aeroportos.map((a) => a.codigo), ['GIG', 'SDU']);
    assert.deepEqual(grupoDaCidade(cidade('VCP')).marcadosPadrao, ['VCP']);
    assert.equal(grupoDaCidade(cidade('CNF')), null);
    assert.equal(grupoDaCidade(cidade('REC')), null);
});

test('aeroportos marcados: URL válida, padrão da cidade e só os que têm dados', () => {
    const sp = grupoDaCidade(cidade('GRU'));
    assert.deepEqual(aeroportosMarcados('cgh,gru', sp, ['GRU', 'CGH', 'VCP']), ['GRU', 'CGH'], 'ordem do grupo');
    assert.deepEqual(aeroportosMarcados('', sp, ['GRU', 'CGH', 'VCP']), ['GRU', 'CGH', 'VCP']);
    assert.deepEqual(aeroportosMarcados('xyz', sp, ['GRU', 'VCP']), ['GRU', 'VCP'], 'inválido cai no padrão');
    assert.deepEqual(aeroportosMarcados('cgh', sp, ['GRU', 'VCP']), ['GRU', 'VCP'], 'sem dados não marca');
    const campinas = grupoDaCidade(cidade('VCP'));
    assert.deepEqual(aeroportosMarcados('', campinas, ['GRU', 'CGH']), ['GRU'], 'padrão sem dados cai no primeiro disponível');
});

// ---------------- junção dos destinos ----------------
const porAeroporto = {
    GRU: [dest('Recife', 600), dest('Salvador', 450), dest('Natal', 700)],
    CGH: [dest('Recife', 520), dest('Salvador', 450), dest('Curitiba', 300)],
    VCP: [dest('Natal', 650), dest('Porto Seguro', 0)],
};
const nomes = { GRU: 'Guarulhos', CGH: 'Congonhas', VCP: 'Viracopos' };

test('cada lugar fica com o preço mais barato e diz de onde sai', () => {
    const r = combinarDestinos(porAeroporto, ['GRU', 'CGH', 'VCP'], nomes);
    assert.deepEqual(
        r.map((d) => `${d.posicao} ${d.nome} ${d.preco} ${d.origem} ${d.saida}`),
        [
            '1 Curitiba 300 CGH Congonhas',
            '2 Salvador 450 GRU Guarulhos', // empate fica com o primeiro do grupo
            '3 Recife 520 CGH Congonhas',
            '4 Natal 650 VCP Viracopos',
            '5 Porto Seguro 0 VCP Viracopos', // sem preço vai para o fim
        ],
    );
});

test('só os marcados entram', () => {
    const r = combinarDestinos(porAeroporto, ['GRU'], nomes);
    assert.deepEqual(r.map((d) => `${d.nome}:${d.origem}`), ['Salvador:GRU', 'Recife:GRU', 'Natal:GRU']);
});

test('cliente e servidor juntam igual', () => {
    for (const marcados of [['GRU', 'CGH', 'VCP'], ['CGH', 'VCP'], ['VCP']]) {
        assert.deepEqual(O.combinarDestinos(porAeroporto, marcados, nomes), combinarDestinos(porAeroporto, marcados, nomes));
    }
});

test('evento aeroportos_saida leva só códigos de 3 letras', () => {
    const enviados = [];
    globalThis.window = { va: (...a) => enviados.push(a) };
    Analytics.aeroportosSaida('destinos_baratos', { aeroportos: ['GRU', 'cgh', 'congonhas'] });
    assert.deepEqual(enviados[0], ['event', { name: 'aeroportos_saida', data: { aeroportos: 'GRU,CGH', pagina: 'destinos_baratos' } }]);
    delete globalThis.window;
});

// ---------------- página montada no servidor ----------------
function supabaseComSnapshots(porOrigem) {
    return async (url) => {
        const origem = decodeURIComponent(String(url).match(/origem=eq\.([^&]+)/)?.[1] || '');
        const destinos = porOrigem[origem];
        const linhas = destinos ? [{ data: '2026-12-20', origem, tipo: 'destinos-baratos', destinos }] : [];
        return new Response(JSON.stringify(linhas), { status: 200, headers: { 'content-type': 'application/json' } });
    };
}

async function renderizar(query, porOrigem) {
    const fetchOriginal = globalThis.fetch;
    const envAntes = { ...process.env };
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://x.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'x';
    globalThis.fetch = supabaseComSnapshots(porOrigem);
    try {
        const { default: handler } = await import('../api/destinos-baratos-page.js');
        let status = 200; let html = '';
        const res = { setHeader() {}, status(c) { status = c; return this; }, send(b) { html = String(b); return this; }, end() { return this; } };
        await handler({ method: 'GET', query }, res);
        return { status, html };
    } finally {
        globalThis.fetch = fetchOriginal;
        process.env = envAntes;
    }
}

const chipsMarcados = (html) => [...html.matchAll(/class="aeroporto-chip active" data-aeroporto="([A-Z]{3})"/g)].map((m) => m[1]);
const chipsTodos = (html) => [...html.matchAll(/class="aeroporto-chip[^"]*" data-aeroporto="([A-Z]{3})"/g)].map((m) => m[1]);

test('São Paulo abre com os três aeroportos marcados e cards dizem de onde saem', async () => {
    const { status, html } = await renderizar({}, porAeroporto);
    assert.equal(status, 200);
    assert.deepEqual(chipsMarcados(html), ['GRU', 'CGH', 'VCP']);
    assert.match(html, /data-origem="CGH" data-aeroporto="CUR" data-nome="Curitiba"/);
    assert.match(html, /Sai de Congonhas \(CGH\)/);
    assert.match(html, /partindo de São Paulo \(Guarulhos, Congonhas e Viracopos\)/);
    assert.match(html, /"grupo":\{"aeroportos"/);
});

test('?aeroportos=cgh marca só Congonhas', async () => {
    const { html } = await renderizar({ aeroportos: 'cgh' }, porAeroporto);
    assert.deepEqual(chipsMarcados(html), ['CGH']);
    assert.deepEqual(chipsTodos(html), ['GRU', 'CGH', 'VCP']);
    assert.doesNotMatch(html, /Sai de Guarulhos/);
});

test('aeroporto sem snapshot não vira opção', async () => {
    const { html } = await renderizar({}, { GRU: porAeroporto.GRU, VCP: porAeroporto.VCP });
    assert.deepEqual(chipsTodos(html), ['GRU', 'VCP']);
});

test('Campinas abre só com Viracopos marcado', async () => {
    const { html } = await renderizar({ cidade: 'campinas' }, porAeroporto);
    assert.deepEqual(chipsMarcados(html), ['VCP']);
    assert.deepEqual(chipsTodos(html), ['VCP', 'GRU', 'CGH']);
});

test('cidade sem grupo segue sem seletor', async () => {
    const { html } = await renderizar({ cidade: 'recife' }, { REC: porAeroporto.GRU });
    assert.doesNotMatch(html, /aeroportos-selector/);
    assert.doesNotMatch(html, /Sai de /);
});
