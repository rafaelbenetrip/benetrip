// Fase 3: links secundários dos cards do Destinos Baratos e do Escapadas.
// O clique principal continua indo ao Google Flights; os dois links novos só
// preenchem formulários que já existem (nenhuma busca nova).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hrefMontarRoteiro, hrefSemanaMaisBarata, renderCardHtml } from '../api/_lib/discovery-shared.js';

const D = {
    nome: 'Rio de Janeiro', pais: 'Brasil', aeroporto: 'GIG', preco: 360, posicao: 1,
    data_ida: '2027-02-25', data_volta: '2027-03-03', imagem: 'https://encrypted-tbn0.gstatic.com/x.jpg',
    estilos: ['praia'], duracao_ideal: { min: 4, max: 7, ideal: 5 },
};
const qs = (href) => Object.fromEntries(new URL(href, 'https://benetrip.com.br').searchParams);

test('"Montar roteiro" leva destino, país e datas do card', () => {
    const href = hrefMontarRoteiro(D);
    assert.ok(href.startsWith('/roteiro-viagem?'));
    assert.deepEqual(qs(href), { destino: 'Rio de Janeiro', pais: 'Brasil', data_ida: '2027-02-25', data_volta: '2027-03-03' });
});

test('"Montar roteiro" sem datas válidas manda só o destino', () => {
    assert.deepEqual(qs(hrefMontarRoteiro({ ...D, data_volta: '2027-02-20' })), { destino: 'Rio de Janeiro', pais: 'Brasil' });
    assert.deepEqual(qs(hrefMontarRoteiro({ ...D, data_ida: null })), { destino: 'Rio de Janeiro', pais: 'Brasil' });
});

test('"Ver semana mais barata" preenche a rota e pede só preenchimento (buscar=0)', () => {
    const p = qs(hrefSemanaMaisBarata(D, 'gru'));
    assert.equal(p.origem, 'GRU');
    assert.equal(p.destino, 'GIG');
    assert.equal(p.nome, 'Rio de Janeiro');
    assert.equal(p.duracao, '6', 'duração = noites entre as datas do preço do card');
    assert.equal(p.data_ida, '2027-02-25');
    assert.equal(p.buscar, '0');
});

test('duração fica dentro de 3 a 30 dias, que é o que o Voos Baratos aceita', () => {
    assert.equal(qs(hrefSemanaMaisBarata({ ...D, data_ida: '2027-01-08', data_volta: '2027-01-10' }, 'GRU')).duracao, '3');
    assert.equal(qs(hrefSemanaMaisBarata({ ...D, data_ida: null, data_volta: null, duracao_ideal: { ideal: 45 } }, 'GRU')).duracao, '30');
    assert.equal(qs(hrefSemanaMaisBarata({ ...D, data_ida: null, data_volta: null, duracao_ideal: null }, 'GRU')).duracao, undefined);
});

test('card com origem: link do Google Flights + barra de ações, sem link dentro de link', () => {
    const html = renderCardHtml(D, { href: 'https://www.google.com/travel/flights?x=1', origem: 'GRU' });
    assert.match(html, /^\s*<article class="dest-item">/);
    const card = html.slice(html.indexOf('<a class="dest-card"'), html.indexOf('</a>', html.indexOf('<a class="dest-card"')) + 4);
    assert.ok(card.includes('google.com/travel/flights'), 'clique principal segue no Google Flights');
    assert.equal((card.match(/<a /g) || []).length, 1, 'nenhum <a> dentro do card');
    assert.match(html, /<a class="dest-acao" href="\/roteiro-viagem\?[^"]+"[^>]*>Montar roteiro<\/a>/);
    assert.match(html, /<a class="dest-acao" href="\/voos-baratos\?[^"]*buscar=0[^"]*"[^>]*>Ver semana mais barata<\/a>/);
});

test('sem aeroporto de 3 letras não há "Ver semana mais barata"; sem origem o card fica como antes', () => {
    const semRota = renderCardHtml({ ...D, aeroporto: '' }, { href: '/x', origem: 'GRU' });
    assert.ok(semRota.includes('Montar roteiro'));
    assert.ok(!semRota.includes('Ver semana mais barata'));
    const antigo = renderCardHtml(D, { href: '/x' });
    assert.ok(!antigo.includes('dest-item') && !antigo.includes('dest-acao'));
});

test('as duas páginas SSR passam a origem para o card', () => {
    for (const f of ['../api/destinos-baratos-page.js', '../api/escapadas-page.js']) {
        const src = readFileSync(new URL(f, import.meta.url), 'utf8');
        const chamadas = src.match(/renderCardHtml\([^)]*\{[\s\S]*?\}\)/g) || [];
        assert.ok(chamadas.length > 0);
        // Com o seletor de aeroportos, o destino pode trazer a própria origem (CGH)
        for (const c of chamadas) assert.match(c, /origem: (d\.origem \|\| )?cidadeAtual\.codigo/, `${f}: ${c.slice(0, 60)}`);
    }
});

test('o JS das páginas espelha os mesmos links (buscar=0 e destino/datas)', () => {
    for (const f of ['../public/assets/js/discovery-page.js', '../public/assets/js/escapadas-page.js']) {
        const src = readFileSync(new URL(f, import.meta.url), 'utf8');
        assert.match(src, /params\.set\('buscar', '0'\)/);
        assert.match(src, /<article class="dest-item">/);
        assert.match(src, /\$\{this\.renderAcoesCard\(d\)\}/);
    }
});

test('Voos Baratos respeita buscar=0 e o Roteiro lê destino e datas', () => {
    const vb = readFileSync(new URL('../public/assets/js/voos-baratos.js', import.meta.url), 'utf8');
    const iAuto = vb.indexOf('Auto-trigger');
    const iSo = vb.indexOf("params.get('buscar') === '0'");
    assert.ok(iSo > iAuto && iSo < vb.indexOf('this.buscar()', iAuto), 'buscar=0 precisa sair antes do disparo automático');
    const rv = readFileSync(new URL('../public/assets/js/roteiro-viagem.js', import.meta.url), 'utf8');
    assert.match(rv, /preencherViaURL\(\)/);
    for (const p of ["'destino'", "'pais'", "'data_ida'", "'data_volta'"]) assert.ok(rv.includes(`params.get(${p})`), p);
});
