// Seletor "Aeroportos de saída" na /escapadas (fase 5): São Paulo (GRU, CGH,
// VCP), Rio (GIG, SDU) e Campinas (VCP + GRU, CGH), por janela de datas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { combinarEscapadas, pesoViabilidade } from '../api/_lib/escapadas-shared.js';
import { combinarDestinos } from '../api/_lib/discovery-shared.js';

const require = createRequire(import.meta.url);
const O = require('../public/assets/js/benetrip-origens.js');

const boa = { nivel: 'boa', recomendavel: true };
const inviavel = { nivel: 'inviavel', recomendavel: false, motivo: 'voo longo', motivos: ['voo longo'] };
const dest = (nome, preco, viabilidade = boa, extra = {}) => ({
    posicao: 0, nome, pais: 'Brasil', aeroporto: nome.slice(0, 3).toUpperCase(), preco, moeda: 'BRL',
    estilos: ['praia'], internacional: false, data_ida: '2027-02-05', data_volta: '2027-02-07',
    duracao_voo_min: 90, paradas: 0, viabilidade, variacao: null, ...extra,
});
const nomes = { GRU: 'Guarulhos', CGH: 'Congonhas', VCP: 'Viracopos' };

// ---------------- junção por janela ----------------
test('voo que cabe na janela ganha de um mais barato que não cabe', () => {
    const porAeroporto = {
        GRU: [dest('Recife', 900), dest('Salvador', 500)],
        CGH: [dest('Recife', 600, inviavel), dest('Curitiba', 300)],
    };
    const r = combinarEscapadas(porAeroporto, ['GRU', 'CGH'], nomes);
    assert.deepEqual(r.map((d) => `${d.nome}:${d.preco}:${d.origem}`), ['Curitiba:300:CGH', 'Salvador:500:GRU', 'Recife:900:GRU']);
    assert.deepEqual(r.map((d) => d.posicao), [1, 2, 3]);
    assert.equal(r[0].saida, 'Congonhas');
});

test('entre dois que não cabem, fica o mais barato, e ele vai para o fim', () => {
    const porAeroporto = {
        GRU: [dest('Manaus', 1500, inviavel), dest('Natal', 800)],
        CGH: [dest('Manaus', 1200, inviavel)],
    };
    const r = combinarEscapadas(porAeroporto, ['GRU', 'CGH'], nomes);
    assert.deepEqual(r.map((d) => `${d.nome}:${d.origem}`), ['Natal:GRU', 'Manaus:CGH']);
    assert.equal(pesoViabilidade(r[1]), 2);
});

test('sem prioridade, o Destinos Baratos segue só pelo preço', () => {
    const porAeroporto = { GRU: [dest('Recife', 900)], CGH: [dest('Recife', 600, inviavel)] };
    assert.equal(combinarDestinos(porAeroporto, ['GRU', 'CGH'], nomes)[0].origem, 'CGH');
});

test('espelho do navegador dá o mesmo resultado com prioridade', () => {
    const porAeroporto = {
        GRU: [dest('Recife', 900), dest('Salvador', 500), dest('Manaus', 1500, inviavel)],
        CGH: [dest('Recife', 600, inviavel), dest('Curitiba', 300), dest('Manaus', 1200, inviavel)],
        VCP: [dest('Salvador', 480)],
    };
    for (const marcados of [['GRU'], ['GRU', 'CGH'], ['GRU', 'CGH', 'VCP'], ['CGH', 'VCP']]) {
        assert.deepEqual(
            O.combinarDestinos(porAeroporto, marcados, nomes, 50, pesoViabilidade),
            combinarDestinos(porAeroporto, marcados, nomes, 50, pesoViabilidade),
            marcados.join(',')
        );
    }
});

// ---------------- página montada no servidor ----------------
// Supabase falso: devolve um snapshot por janela pedida para cada origem com dados
function supabaseComJanelas(porOrigem) {
    return async (url) => {
        const u = decodeURIComponent(String(url));
        const origem = u.match(/origem=eq\.([^&]+)/)?.[1] || '';
        const tipos = [...(u.match(/tipo=in\.\(([^)]*)\)/)?.[1] || '').matchAll(/"([^"]+)"/g)].map((m) => m[1]);
        const destinos = porOrigem[origem];
        const linhas = destinos ? tipos.map((tipo) => ({ data: '2026-12-20', origem, tipo, destinos })) : [];
        return new Response(JSON.stringify(linhas), { status: 200, headers: { 'content-type': 'application/json' } });
    };
}

async function renderizar(query, porOrigem) {
    const fetchOriginal = globalThis.fetch;
    const envAntes = { ...process.env };
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://x.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'x';
    globalThis.fetch = supabaseComJanelas(porOrigem);
    try {
        const { default: handler } = await import('../api/escapadas-page.js');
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
const dadosIniciais = (html) => JSON.parse(html.match(/<script id="escapadas-initial-data" type="application\/json">([\s\S]*?)<\/script>/)[1]);

const snaps = {
    GRU: [dest('Recife', 900), dest('Salvador', 500)],
    CGH: [dest('Recife', 600, inviavel), dest('Curitiba', 300)],
    VCP: [dest('Natal', 650)],
};

test('São Paulo: três aeroportos marcados, card diz de onde sai e o link sai dele', async () => {
    const { status, html } = await renderizar({}, snaps);
    assert.equal(status, 200);
    assert.deepEqual(chipsMarcados(html), ['GRU', 'CGH', 'VCP']);
    assert.match(html, /data-origem="CGH" data-aeroporto="CUR" data-nome="Curitiba"/);
    assert.match(html, /Sai de Congonhas \(CGH\)/);
    assert.match(html, /saindo de São Paulo \(Guarulhos, Congonhas e Viracopos\)/);
    assert.match(html, /ida e volta · São Paulo \(GRU, CGH, VCP\)/);
    // Recife inviável de CGH perde para o Recife viável de GRU
    assert.match(html, /data-origem="GRU" data-aeroporto="REC" data-nome="Recife"/);
    assert.match(html, /a partir de R\$ 300/);
});

test('dados iniciais trazem os destinos por aeroporto em cada janela, sem repetir a lista', async () => {
    const { html } = await renderizar({}, snaps);
    const d = dadosIniciais(html);
    assert.deepEqual(d.grupo.marcados, ['GRU', 'CGH', 'VCP']);
    assert.ok(d.janelas.length > 0);
    for (const j of d.janelas) {
        assert.deepEqual(j.destinos, []);
        assert.deepEqual(Object.keys(j.porAeroporto), ['GRU', 'CGH', 'VCP']);
        assert.equal(j.datas.CGH, '2026-12-20');
    }
});

test('?aeroportos=cgh marca só Congonhas', async () => {
    const { html } = await renderizar({ aeroportos: 'cgh' }, snaps);
    assert.deepEqual(chipsMarcados(html), ['CGH']);
    assert.deepEqual(chipsTodos(html), ['GRU', 'CGH', 'VCP']);
    assert.doesNotMatch(html, /Sai de Guarulhos/);
});

test('aeroporto sem snapshot não vira opção', async () => {
    const { html } = await renderizar({}, { GRU: snaps.GRU, VCP: snaps.VCP });
    assert.deepEqual(chipsTodos(html), ['GRU', 'VCP']);
    assert.ok(!('CGH' in dadosIniciais(html).janelas[0].porAeroporto));
});

test('Campinas abre só com Viracopos; Rio com Galeão e Santos Dumont', async () => {
    const campinas = await renderizar({ cidade: 'campinas' }, snaps);
    assert.deepEqual(chipsMarcados(campinas.html), ['VCP']);
    assert.deepEqual(chipsTodos(campinas.html), ['VCP', 'GRU', 'CGH']);
    const rio = await renderizar({ cidade: 'rio-de-janeiro' }, { GIG: snaps.GRU, SDU: snaps.CGH });
    assert.deepEqual(chipsMarcados(rio.html), ['GIG', 'SDU']);
    assert.match(rio.html, /Sai de Santos Dumont \(SDU\)/);
});

test('BH e Recife seguem sem seletor e com a lista completa nos dados', async () => {
    for (const [cidade, codigo] of [['belo-horizonte', 'CNF'], ['recife', 'REC']]) {
        const { html } = await renderizar({ cidade }, { [codigo]: snaps.GRU });
        assert.doesNotMatch(html, /aeroportos-selector/);
        assert.doesNotMatch(html, /Sai de /);
        const d = dadosIniciais(html);
        assert.equal(d.grupo, null);
        assert.equal(d.janelas[0].destinos.length, 2);
    }
});
