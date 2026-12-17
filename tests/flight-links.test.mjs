// Testes do módulo compartilhado de links externos (P2 — aeroportos agregados)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const links = require('../public/assets/js/benetrip-flight-links.js');

// Decodifica o tfs para conferir quais aeroportos foram realmente codificados
function airportsInUrl(url) {
    const tfs = new URL(url).searchParams.get('tfs');
    const raw = Buffer.from(tfs.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1');
    return raw.match(/[A-Z]{3}/g) || [];
}

test('aeroporto real da tarifa vence a lista da cidade agregada', () => {
    const sao = { code: '/m/022pfm', isCityCode: true, aeroportosIncluidos: ['GRU', 'CGH', 'VCP'] };
    const { codes, resolvido } = links.resolveAirports(sao, 'VCP');
    assert.deepEqual(codes, ['VCP']);
    assert.equal(resolvido, 'tarifa');
});

test('sem aeroporto real, cidade agrupada vira o código de cidade do Google', () => {
    const sao = { code: '/m/022pfm', isCityCode: true, aeroportosIncluidos: ['GRU', 'CGH', 'VCP'] };
    const { codes, resolvido } = links.resolveAirports(sao, null);
    assert.deepEqual(codes, ['/m/022pfm']);
    assert.equal(resolvido, 'grupo');
});

test('grupo sem código de cidade ainda cai na lista de aeroportos', () => {
    const grupo = { code: 'SAO', isCityCode: true, aeroportosIncluidos: ['GRU', 'CGH', 'VCP'] };
    assert.deepEqual(links.resolveAirports(grupo, null).codes, ['GRU', 'CGH', 'VCP']);
});

test('aeroporto único é preservado', () => {
    const { codes, resolvido } = links.resolveAirports({ code: 'SSA' }, null);
    assert.deepEqual(codes, ['SSA']);
    assert.equal(resolvido, 'unico');
});

test('CTA de tarifa de VCP não abre GRU', () => {
    const url = links.buildUrl({
        origins: 'VCP', destinations: 'SSA',
        departDate: '2026-11-12', returnDate: '2026-11-19',
    });
    const airports = airportsInUrl(url);
    assert.ok(airports.includes('VCP'));
    assert.ok(!airports.includes('GRU'));
});

// Lê os pares (tipo, código) dos lugares codificados no tfs
function lugaresNoTfs(url) {
    const tfs = new URL(url).searchParams.get('tfs');
    const raw = Buffer.from(tfs.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1');
    // mensagem de lugar: 08 <tipo> 12 <tamanho> <código>
    const lugares = [];
    for (const m of raw.matchAll(/\x08([\x01\x03])\x12([\s\S])/g)) {
        const ini = m.index + 4;
        lugares.push([m[1].charCodeAt(0), raw.slice(ini, ini + m[2].charCodeAt(0))]);
    }
    return lugares;
}

test('origem agregada vai como cidade (tipo 3), sem aeroportos repetidos', () => {
    const url = links.buildUrl({
        origins: '/m/022pfm', destinations: 'SSA',
        departDate: '2027-02-10', returnDate: '2027-02-15',
    });
    // ida: SAO -> SSA; volta: SSA -> SAO
    assert.deepEqual(lugaresNoTfs(url), [[3, '/m/022pfm'], [1, 'SSA'], [1, 'SSA'], [3, '/m/022pfm']]);
    assert.ok(!airportsInUrl(url).includes('GRU'));
});

test('código de cidade preserva maiúsculas e minúsculas', () => {
    const url = links.buildUrl({ origins: '/m/02_286', destinations: 'GRU', departDate: '2027-02-10' });
    assert.deepEqual(lugaresNoTfs(url)[0], [3, '/m/02_286']);
});

// Bytes do tfs/tfu de uma URL que o próprio Google Voos gerou (dez/2026)
// para GRU⇄SSA, 10 a 15/02/2027, 2 adultos e 1 criança.
const TFS_GOOGLE = 'CBwQAhoeEgoyMDI3LTAyLTEwagcIARIDR1JVcgcIARIDU1NBGh4SCjIwMjctMDItMTVqBwgBEgNTU0FyBwgBEgNHUlVAAUABQAJIAXABggELCP___________wGYAQE';
const TFU_GOOGLE = 'EgYIABAAGAA';

test('URL igual à que o Google Voos gera hoje (passageiros dentro do tfs)', () => {
    const url = links.buildUrl({
        origins: 'GRU', destinations: 'SSA',
        departDate: '2027-02-10', returnDate: '2027-02-15',
        adults: 2, children: 1, infants: 0, currency: 'BRL',
    });
    const parsed = new URL(url);
    assert.equal(parsed.hostname, 'www.google.com');
    assert.equal(parsed.searchParams.get('tfs'), TFS_GOOGLE);
    assert.equal(parsed.searchParams.get('tfu'), TFU_GOOGLE);
    assert.equal(parsed.searchParams.get('curr'), 'BRL');
});

test('cada passageiro vira um registro no tfs; bebê de colo é o tipo 4', () => {
    const url = links.buildUrl({
        origins: 'GRU', destinations: 'SSA',
        departDate: '2027-02-10', returnDate: '2027-02-15',
        adults: 2, children: 1, infants: 1,
    });
    const tfs = new URL(url).searchParams.get('tfs');
    const raw = Buffer.from(tfs.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    // campo 8 (varint) = byte 0x40 seguido do tipo
    const tipos = [];
    for (let i = 0; i < raw.length - 1; i++) if (raw[i] === 0x40 && raw[i + 1] <= 4) tipos.push(raw[i + 1]);
    assert.deepEqual(tipos, [1, 1, 2, 4]);
});

test('só ida (sem returnDate) gera URL válida', () => {
    const url = links.buildUrl({ origins: 'GRU', destinations: 'SSA', departDate: '2026-11-12' });
    assert.ok(url);
    assert.ok(airportsInUrl(url).includes('SSA'));
});

test('entrada inválida devolve null em vez de link quebrado', () => {
    assert.equal(links.buildUrl({ origins: '', destinations: 'SSA', departDate: '2026-11-12' }), null);
    assert.equal(links.buildUrl({ origins: 'GRU', destinations: 'SSA', departDate: '' }), null);
    assert.deepEqual(links.resolveAirports({ code: '/m/022pfm' }, null).codes, []);
});
