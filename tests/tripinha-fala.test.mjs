import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarConteudoTripinha, escolhaDaTripinha } from '../api/_lib/tripinha-shared.js';
import { calcularVariacoesHistorico, renderStatsBarHtml } from '../api/_lib/discovery-shared.js';

// Caso real de GRU em 16/12/2026: Rio a R$ 360, média anterior R$ 578.
function cenarioRio() {
    const hoje = [
        { nome: 'Ribeirão Preto', pais: 'Brasil', preco: 332, estilos: ['cidade'] },
        { nome: 'Rio de Janeiro', pais: 'Brasil', preco: 360, estilos: ['praia', 'cidade'] },
        { nome: 'Florianópolis', pais: 'Brasil', preco: 367, estilos: ['praia', 'natureza'] },
        { nome: 'Bonito', pais: 'Brasil', preco: 832, estilos: ['natureza'] },
    ];
    const anteriores = [570, 580, 584, 578].map((p) => ({
        destinos: [
            { nome: 'Rio de Janeiro', pais: 'Brasil', preco: p },
            { nome: 'Ribeirão Preto', pais: 'Brasil', preco: 332 },
        ],
    }));
    return calcularVariacoesHistorico(hoje, anteriores);
}

test('a fala da Tripinha usa o mesmo número da variação do card', () => {
    const destinos = cenarioRio();
    const rio = destinos.find((d) => d.nome === 'Rio de Janeiro');
    const { insight } = montarConteudoTripinha('São Paulo', destinos, { dataSnapshot: new Date().toISOString().slice(0, 10) });
    assert.match(insight, /Rio de Janeiro/);
    assert.match(insight, /R\$ 360/);
    const pct = Math.abs(rio.variacao.percentual).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    const dif = Math.abs(rio.variacao.diferenca).toLocaleString('pt-BR');
    assert.ok(insight.includes(`${pct}%`) || insight.includes(`R$ ${dif}`), insight);
});

test('a escolha da Tripinha não repete a cidade da fala nem a mais barata', () => {
    const destinos = cenarioRio();
    const { escolha } = montarConteudoTripinha('São Paulo', destinos, { dataSnapshot: new Date().toISOString().slice(0, 10) });
    assert.equal(escolha.nome, 'Florianópolis');
    assert.doesNotMatch(escolha.motivo, /\d/);
});

test('escolha sem lazer cai no mais barato restante', () => {
    const e = escolhaDaTripinha([{ nome: 'A', preco: 100, estilos: ['cidade'] }, { nome: 'B', preco: 200, estilos: ['cidade'] }], { excluirNomes: ['A'] });
    assert.equal(e.nome, 'B');
});

test('quadro "Maior queda" não repete a cidade do "Menor preço"', () => {
    const destinos = [
        { nome: 'Rio de Janeiro', pais: 'Brasil', preco: 360, estilos: ['praia'], variacao: { direcao: 'desceu', percentual: -37.7, preco_anterior: 578, diferenca: -218 } },
        { nome: 'Florianópolis', pais: 'Brasil', preco: 367, estilos: ['praia'], data_ida: '2027-02-15', data_volta: '2027-02-21' },
        { nome: 'Lima', pais: 'Peru', preco: 1951, estilos: ['cidade'], internacional: true },
    ];
    const html = renderStatsBarHtml(destinos);
    assert.doesNotMatch(html, /Maior queda/);
    assert.match(html, /Praia mais barata/);
    assert.match(html, /Florianópolis/);
});

test('sem praia, o segundo quadro mostra o internacional mais barato', () => {
    const destinos = [
        { nome: 'Rio de Janeiro', pais: 'Brasil', preco: 360, estilos: ['cidade'], variacao: { direcao: 'desceu', percentual: -37.7, preco_anterior: 578, diferenca: -218 } },
        { nome: 'Lima', pais: 'Peru', preco: 1951, estilos: ['cidade'], internacional: true },
    ];
    assert.match(renderStatsBarHtml(destinos), /Internacional mais barato/);
});

test('quando são cidades diferentes, "Maior queda" continua', () => {
    const destinos = [
        { nome: 'Ribeirão Preto', pais: 'Brasil', preco: 332, estilos: ['cidade'] },
        { nome: 'Rio de Janeiro', pais: 'Brasil', preco: 360, estilos: ['praia'], variacao: { direcao: 'desceu', percentual: -37.7, preco_anterior: 578, diferenca: -218 } },
    ];
    const html = renderStatsBarHtml(destinos);
    assert.match(html, /Maior queda/);
    assert.match(html, /37,7%/);
});
