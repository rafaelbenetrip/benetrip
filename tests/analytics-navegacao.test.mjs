// Fase 4: eventos de navegação no Vercel Web Analytics (plano Pro).
// O script da Vercel só lê as propriedades em `data` e o plano Pro aceita 2
// por evento: a página vai no nome do evento, rota e posição nas propriedades.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Analytics = require('../public/assets/js/benetrip-analytics.js');

let enviados;
beforeEach(() => {
    enviados = [];
    globalThis.window = { va: (...args) => enviados.push(args) };
});

test('propriedades vão em data, no formato que o script da Vercel lê', () => {
    Analytics.toolViewed('voos');
    assert.deepEqual(enviados, [['event', { name: 'tool_viewed', data: { ferramenta: 'voos' } }]]);
});

test('nenhum evento sai com mais de 2 propriedades', () => {
    Analytics.searchSubmitted('descobrir-destinos', { escopo: 'nacional', passageiros: 2, noites: 5, com_criancas: false });
    const [, { data }] = enviados[0];
    assert.equal(Object.keys(data).length, 2);
    assert.deepEqual(data, { ferramenta: 'descobrir-destinos', escopo: 'nacional' });
    assert.equal(Analytics.MAX_PROPRIEDADES, 2);
});

test('saída para o Google Flights: página no nome, rota e posição nas propriedades', () => {
    Analytics.saidaGoogleFlights('destinos_baratos', { origem: 'gru', destino: 'REC', posicao: 4 });
    Analytics.saidaGoogleFlights('escapadas', { origem: 'REC', destino: 'FOR', posicao: 1 });
    Analytics.saidaGoogleFlights('home', { origem: 'GRU', destino: 'GIG', posicao: 'balao' });
    assert.deepEqual(enviados.map(([, e]) => e), [
        { name: 'gf_destinos_baratos', data: { rota: 'GRU-REC', posicao: 4 } },
        { name: 'gf_escapadas', data: { rota: 'REC-FOR', posicao: 1 } },
        { name: 'gf_home', data: { rota: 'GRU-GIG', posicao: 'balao' } },
    ]);
    assert.equal(Analytics.saidaGoogleFlights('pagina-inventada', { origem: 'GRU', destino: 'REC' }), null);
});

test('links da fase 3 e card de feriado da home', () => {
    Analytics.montarRoteiro('escapadas', { origem: 'REC', destino: 'FOR' });
    Analytics.semanaMaisBarata('destinos_baratos', { origem: 'GRU', destino: 'SSA' });
    Analytics.feriadoHome({ origem: 'GRU', janela: 'feriado-natal-2026' });
    assert.deepEqual(enviados.map(([, e]) => e), [
        { name: 'montar_roteiro', data: { rota: 'REC-FOR', pagina: 'escapadas' } },
        { name: 'semana_mais_barata', data: { rota: 'GRU-SSA', pagina: 'destinos_baratos' } },
        { name: 'feriado_home', data: { origem: 'GRU', janela: 'feriado-natal-2026' } },
    ]);
});

test('rota só aceita códigos de 3 letras (nada de texto livre)', () => {
    assert.equal(Analytics.rota('GRU', 'REC'), 'GRU-REC');
    assert.equal(Analytics.rota('/m/022pfm', 'REC'), 'REC');
    assert.equal(Analytics.rota('Rio de Janeiro', 'praia boa'), null);
});

test('as três páginas carregam o wrapper e o JS que mede os cliques', () => {
    for (const f of ['../api/home-page.js', '../api/destinos-baratos-page.js', '../api/escapadas-page.js']) {
        const src = readFileSync(new URL(f, import.meta.url), 'utf8');
        assert.match(src, /\/assets\/js\/benetrip-analytics\.js/, f);
        assert.match(src, /window\.va = window\.va \|\|/, `${f}: fila do va antes do script da Vercel`);
    }
    const medem = {
        '../public/assets/js/home-page.js': ['saidaGoogleFlights', 'feriadoHome'],
        '../public/assets/js/discovery-page.js': ['saidaGoogleFlights', 'montarRoteiro', 'semanaMaisBarata'],
        '../public/assets/js/escapadas-page.js': ['saidaGoogleFlights', 'montarRoteiro', 'semanaMaisBarata'],
    };
    for (const [f, chamadas] of Object.entries(medem)) {
        const src = readFileSync(new URL(f, import.meta.url), 'utf8');
        for (const c of chamadas) assert.ok(src.includes(`.${c}(`), `${f} não chama ${c}`);
    }
});

test('busca_ao_vivo leva só o código de 3 letras da origem e a página', () => {
    Analytics.buscaAoVivo('destinos_baratos', { origem: 'udi' });
    Analytics.buscaAoVivo('escapadas', { origem: 'congonhas' });
    assert.deepEqual(enviados[0], ['event', { name: 'busca_ao_vivo', data: { origem: 'UDI', pagina: 'destinos_baratos' } }]);
    // Texto digitado não vira propriedade
    assert.deepEqual(enviados[1], ['event', { name: 'busca_ao_vivo', data: { pagina: 'escapadas' } }]);
});
