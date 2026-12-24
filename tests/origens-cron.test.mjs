// Lista de origens dos crons (brazilian-airports.json v3.0): cidades com página
// + aeroportos extras (Congonhas e Santos Dumont), que não viram página própria.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { carregarCidades, carregarOrigensDoCron, encontrarCidadePorSlug, chipsDeCidade } from '../api/_lib/discovery-shared.js';
import { calcularLote as loteDiscovery } from '../api/cron/update-discovery.js';
import { calcularLote as loteEscapadas } from '../api/cron/update-escapadas.js';

const ler = (caminho) => readFileSync(new URL(caminho, import.meta.url), 'utf-8');
const json = JSON.parse(ler('../api/data/brazilian-airports.json'));
const vercel = JSON.parse(ler('../vercel.json'));

test('as duas cópias do arquivo de cidades são iguais', () => {
    assert.equal(ler('../public/assets/data/brazilian-airports.json'), ler('../api/data/brazilian-airports.json'));
});

test('os crons pesquisam 30 origens, sem código repetido', () => {
    const origens = carregarOrigensDoCron();
    assert.equal(origens.length, 30);
    assert.equal(new Set(origens.map((o) => o.codigo)).size, 30);
});

test('Boa Vista e Macapá saíram; Congonhas e Santos Dumont entraram só no cron', () => {
    const doCron = carregarOrigensDoCron().map((o) => o.codigo);
    const comPagina = carregarCidades().map((c) => c.codigo);
    for (const fora of ['BVB', 'MCP']) {
        assert.ok(!doCron.includes(fora), fora);
    }
    for (const extra of ['CGH', 'SDU']) {
        assert.ok(doCron.includes(extra), extra);
        assert.ok(!comPagina.includes(extra), `${extra} não pode virar página`);
    }
    assert.equal(comPagina.length, 28);
    assert.equal(encontrarCidadePorSlug('boa-vista'), null);
    assert.equal(encontrarCidadePorSlug('macapa'), null);
});

test('cada aeroporto extra aponta para uma cidade com página', () => {
    const comPagina = new Set(carregarCidades().map((c) => c.codigo));
    const cidadeDe = Object.fromEntries(json.aeroportos_extras.map((a) => [a.codigo, a.cidade]));
    assert.deepEqual(cidadeDe, { CGH: 'GRU', SDU: 'GIG' });
    for (const a of json.aeroportos_extras) assert.ok(comPagina.has(a.cidade), a.codigo);
});

// Horários reais dos crons, lidos do vercel.json
function horasDoCron(caminho) {
    const cron = vercel.crons.find((c) => c.path === caminho);
    return cron.schedule.split(' ')[1].split(',').map(Number);
}

for (const [nome, caminho, calcularLote, porLote] of [
    ['destinos baratos', '/api/cron/update-discovery', loteDiscovery, 15],
    ['escapadas', '/api/cron/update-escapadas', loteEscapadas, 8],
]) {
    test(`cron de ${nome} cobre as 30 origens todo dia`, () => {
        const origens = carregarOrigensDoCron();
        const cobertas = new Set();
        for (const hora of horasDoCron(caminho)) {
            const lote = calcularLote(origens.length, undefined, hora);
            origens.slice(lote * porLote, lote * porLote + porLote).forEach((o) => cobertas.add(o.codigo));
        }
        assert.equal(cobertas.size, origens.length);
    });
}

test('o scroll de cidades traz todas as cidades com página, por população', () => {
    const cidades = carregarCidades();
    for (const c of cidades) assert.ok(Number.isInteger(c.populacao) && c.populacao > 0, c.codigo);

    const codigos = chipsDeCidade(encontrarCidadePorSlug('sao-paulo'), cidades).map((c) => c.codigo);
    assert.deepEqual([...codigos].sort(), cidades.map((c) => c.codigo).sort());
    assert.deepEqual(codigos.slice(0, 6), ['GRU', 'GIG', 'BSB', 'FOR', 'SSA', 'CNF']);
    assert.equal(codigos.at(-1), 'NVT');
});

test('a cidade da página abre o scroll, sem repetir nem tirar outra', () => {
    const cidades = carregarCidades();
    const ordemDoArquivo = cidades.map((c) => c.codigo);
    const codigos = chipsDeCidade(encontrarCidadePorSlug('palmas'), cidades).map((c) => c.codigo);
    assert.deepEqual(codigos.slice(0, 3), ['PMW', 'GRU', 'GIG']);
    assert.equal(new Set(codigos).size, cidades.length);
    // Os lotes dos crons dependem da ordem do arquivo
    assert.deepEqual(cidades.map((c) => c.codigo), ordemDoArquivo);
});
