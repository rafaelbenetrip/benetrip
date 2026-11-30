// Testes da cobertura de buscas do Todos os Destinos (P0)
// A promessa é: resultados("todos") ⊇ resultados("nacional")
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarBuscas, resolveGeo, resolverInterests, INTERESSE_PADRAO } from '../api/search-destinations.js';

const baseParams = { departure_id: 'SAO', interests: 'popular', currency: 'BRL' };

// Origem brasileira: repare que o kgmid_continente do JSON de cidades
// (/m/06n3y) é diferente do id da tabela de continentes (/m/0dg3n1) — foi
// essa divergência que fazia "Todos" perder destinos nacionais.
const geoBR = {
    codigo_pais: 'BR',
    pais: 'Brasil',
    kgmid_pais: '/m/015fr',
    continente: 'América do Sul',
    kgmid_continente: '/m/06n3y',
};

const arrivalIds = (buscas) => buscas.map(b => b.params.arrival_id ?? null);

test('todos os escopos executam a busca GLOBAL', () => {
    for (const escopo of ['nacional', 'internacional', 'tanto_faz']) {
        assert.ok(arrivalIds(montarBuscas(baseParams, geoBR, escopo)).includes(null),
            `escopo ${escopo} sem busca global`);
    }
});

test('"todos" é superset das buscas do escopo nacional', () => {
    const nacional = new Set(arrivalIds(montarBuscas(baseParams, geoBR, 'nacional')));
    const todos = new Set(arrivalIds(montarBuscas(baseParams, geoBR, 'tanto_faz')));
    for (const id of nacional) {
        assert.ok(todos.has(id), `busca ${id} existe no nacional mas falta em "todos"`);
    }
});

test('"todos" é superset das buscas do escopo internacional', () => {
    const intl = new Set(arrivalIds(montarBuscas(baseParams, geoBR, 'internacional')));
    const todos = new Set(arrivalIds(montarBuscas(baseParams, geoBR, 'tanto_faz')));
    for (const id of intl) {
        assert.ok(todos.has(id), `busca ${id} existe no internacional mas falta em "todos"`);
    }
});

test('o continente do JSON de cidades é consultado mesmo no escopo amplo', () => {
    const todos = arrivalIds(montarBuscas(baseParams, geoBR, 'tanto_faz'));
    assert.ok(todos.includes('/m/06n3y'),
        'sem essa busca "Todos" perde os destinos que só aparecem no continente do geo');
    assert.ok(todos.includes('/m/0dg3n1'), 'o continente da estratégia continua sendo consultado');
});

test('a busca por país entra em todos os escopos', () => {
    for (const escopo of ['nacional', 'internacional', 'tanto_faz']) {
        assert.ok(arrivalIds(montarBuscas(baseParams, geoBR, escopo)).includes('/m/015fr'),
            `escopo ${escopo} sem busca por país`);
    }
});

test('nenhum arrival_id é consultado duas vezes (não desperdiça chamada)', () => {
    for (const escopo of ['nacional', 'internacional', 'tanto_faz']) {
        const ids = arrivalIds(montarBuscas(baseParams, geoBR, escopo));
        assert.equal(ids.length, new Set(ids).size, `escopo ${escopo} repete busca`);
    }
});

test('geo com continente igual ao da estratégia não gera busca duplicada', () => {
    const geoIgual = { ...geoBR, kgmid_continente: '/m/0dg3n1' };
    const ids = arrivalIds(montarBuscas(baseParams, geoIgual, 'tanto_faz'));
    assert.equal(ids.length, new Set(ids).size);
});

test('sem geo resolvido ainda existe a busca global', () => {
    const buscas = montarBuscas(baseParams, null, 'tanto_faz');
    assert.equal(buscas.length, 1);
    assert.equal(buscas[0].params.arrival_id, undefined);
});

test('os parâmetros base são preservados em cada busca', () => {
    for (const b of montarBuscas(baseParams, geoBR, 'tanto_faz')) {
        assert.equal(b.params.departure_id, 'SAO');
        assert.equal(b.params.currency, 'BRL');
        assert.ok(b.label, 'toda busca precisa de rótulo para rastrear a origem do resultado');
    }
});

// ============================================================
// PREFERÊNCIA → FILTRO TEMÁTICO DO PROVEDOR
//
// `interests` não escolhe só quais destinos voltam: o provedor devolve cada
// destino ILUSTRADO pelo tema. Enquanto relax se traduzia como "beaches",
// Belo Horizonte vinha com foto de praia e a mesma cidade trocava de foto
// quando o viajante mudava a preferência.
// ============================================================
test('relax não vira filtro de praia', () => {
    // A regressão que estes testes existem para impedir. "Relax" pode ser
    // serra, campo ou pousada: reduzir a praia decidia por praia sem que
    // ninguém tivesse pedido praia.
    assert.equal(resolverInterests(['relax']), INTERESSE_PADRAO);
    assert.notEqual(resolverInterests(['relax']), 'beaches');
});

test('aventura e cultura seguem traduzidas', () => {
    // "Trilha" e "museu" atravessam a tradução sem virar outra coisa.
    assert.equal(resolverInterests(['aventura']), 'outdoors');
    assert.equal(resolverInterests(['cultura']), 'museums');
});

test('urbano continua sem filtro temático', () => {
    assert.equal(resolverInterests(['urbano']), INTERESSE_PADRAO);
});

test('duas ou mais preferências não elegem um tema em silêncio', () => {
    // O provedor aceita um tema só: escolher um descartaria o outro sem o
    // viajante saber.
    assert.equal(resolverInterests(['relax', 'cultura']), INTERESSE_PADRAO);
    assert.equal(resolverInterests(['aventura', 'cultura', 'urbano']), INTERESSE_PADRAO);
});

test('entrada vazia ou desconhecida cai no padrão, nunca em undefined', () => {
    for (const entrada of [[], null, undefined, ['inexistente'], [''], 'relax']) {
        assert.equal(resolverInterests(entrada), INTERESSE_PADRAO,
            `entrada ${JSON.stringify(entrada)} não caiu no padrão`);
    }
});

// O autocomplete (benetrip-places.js) manda país e código do país, mas não os
// kgmids. Com esse geo parcial só a busca GLOBAL rodava: SAO trazia 72
// destinos em vez de 321.
const geoParcialBR = { codigo_pais: 'BR', pais: 'Brasil', kgmid_pais: '', continente: '', kgmid_continente: '' };

test('geo parcial do frontend é completado pela tabela (SAO via kgmid)', () => {
    const geo = resolveGeo('/m/022pfm', geoParcialBR);
    assert.equal(geo.pais, 'Brasil');
    assert.equal(geo.kgmid_pais, '/m/015fr');
    assert.equal(geo.continente, 'América do Sul');
    assert.ok(geo.kgmid_continente);
    assert.ok(montarBuscas(baseParams, geo, 'tanto_faz').length >= 5,
        'origem brasileira deveria buscar país e continentes, não só GLOBAL');
});

test('geo parcial é completado pelo aeroporto quando a origem é IATA', () => {
    const geo = resolveGeo('GRU', geoParcialBR);
    assert.equal(geo.kgmid_pais, '/m/015fr');
    assert.equal(geo.continente, 'América do Sul');
});

test('kgmid sem fallback conhecido resolve pelo código do país', () => {
    const geo = resolveGeo('/m/kgmid_desconhecido', { codigo_pais: 'PT', pais: 'Portugal' });
    assert.equal(geo.kgmid_pais, '/m/05r4w');
    assert.equal(geo.continente, 'Europa');
});

test('campos preenchidos pelo frontend prevalecem sobre a tabela', () => {
    const geo = resolveGeo('GRU', { ...geoBR });
    assert.deepEqual(geo, geoBR);
});

test('aeroporto de outro país que o informado não contamina o geo', () => {
    const geo = resolveGeo('GRU', { codigo_pais: 'PT', pais: 'Portugal' });
    assert.equal(geo.kgmid_pais, '/m/05r4w');
});

test('sem frontend e sem tabela, geo não é inventado', () => {
    assert.equal(resolveGeo('/m/kgmid_desconhecido', undefined), null);
});
