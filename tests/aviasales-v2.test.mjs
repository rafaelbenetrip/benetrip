// Testes do adapter da Flight Search API nova (busca de /voos)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import buscar from '../api/flight-search.js';
import resultados from '../api/flight-results.js';
import clicar from '../api/flight-click.js';
import {
    valoresOrdenados, assinar, montarBusca, selarBusca, abrirBusca, baseDosResultados, normalizarLote,
} from '../api/_lib/aviasales-v2.js';

test('assinatura segue a ordem do exemplo da documentação', () => {
    const corpo = {
        currency_code: 'USD', marker: 'YourMarker', market_code: 'US', locale: 'US',
        search_params: {
            directions: [
                { origin: 'LAX', destination: 'NYC', date: '2026-09-09' },
                { origin: 'NYC', destination: 'LAX', date: '2026-09-25' },
            ],
            trip_class: 'Y', passengers: { adults: 1, children: 0, infants: 0 },
        },
    };
    const esperado = 'USD:US:YourMarker:US:2026-09-09:NYC:LAX:2026-09-25:LAX:NYC:1:0:0:Y';
    assert.equal(valoresOrdenados(corpo).join(':'), esperado);
    assert.equal(assinar(corpo, 'tok'), createHash('md5').update(`tok:${esperado}`).digest('hex'));
});

test('busca vai com mercado BR; só ida tem uma direção', () => {
    const c = montarBusca({ origem: 'GRU', destino: 'LIS', ida: '2027-03-10', volta: '', moeda: 'BRL', adultos: 1, criancas: 0, bebes: 0 }, 1);
    assert.equal(c.market_code, 'BR');
    assert.equal(c.currency_code, 'BRL');
    assert.equal(c.search_params.directions.length, 1);
});

test('identificador adulterado é recusado', () => {
    const selo = selarBusca({ id: 'x', base: 'https://a.com' }, 's');
    assert.equal(abrirBusca(selo, 's').id, 'x');
    const outro = Buffer.from('{"id":"x","base":"https://mau.com"}').toString('base64url');
    assert.equal(abrirBusca(`${outro}.${selo.split('.')[1]}`, 's'), null);
    assert.equal(abrirBusca('lixo', 's'), null);
    assert.equal(abrirBusca(selo, 'outro'), null);
});

test('results_url aceita domínio puro e recusa http', () => {
    assert.equal(baseDosResultados('r.exemplo.com'), 'https://r.exemplo.com');
    assert.equal(baseDosResultados('https://r.exemplo.com/x'), 'https://r.exemplo.com');
    assert.equal(baseDosResultados('http://r.exemplo.com'), null);
    assert.equal(baseDosResultados(''), null);
});

const lote = () => ({
    last_update_timestamp: 99,
    agents: { 7: { label: 'Agência A' }, 8: { label: { en: { default: 'Agência B' } } } },
    airlines: { TP: { name: 'TAP' } },
    flight_legs: [{
        origin: 'GRU', destination: 'LIS',
        local_departure_date_time: '2027-03-10 22:00:00', local_arrival_date_time: '2027-03-11 11:00:00',
        departure_unix_timestamp: 1000000, arrival_unix_timestamp: 1036000,
        operating_carrier_designator: { carrier: 'TP', number: '82' },
    }],
    tickets: [{
        signature: 's1', segments: [{ flights: [0] }],
        proposals: [
            { id: 'p1', agent_id: 7, price: { value: 4100.4, currency_code: 'BRL' } },
            { id: 'p2', agent_id: 8, price: { value: 700, currency_code: 'USD' } },
        ],
    }],
});

test('lote vira o formato da tela, e outra moeda fica só no diagnóstico', () => {
    const r = normalizarLote([lote()], 'BRL');
    assert.equal(r.cursor, 99);
    const p = r.proposals[0];
    assert.equal(p.price, 4100);
    assert.equal(p.terms_url, 'p1');
    assert.equal(p.all_terms.length, 1);
    assert.equal(p.segments[0].total_duration, 600);
    assert.equal(p.segments[0].flights[0].airline_name, 'TAP');
    assert.deepEqual(r.diagnostico.agencias, { 'Agência A|BRL': 1, 'Agência B|USD': 1 });
    assert.equal(r.diagnostico.descartes.outra_moeda, 1);
});

test('trecho sem horário descarta o itinerário em vez de inventar', () => {
    const l = lote();
    delete l.flight_legs[0].local_departure_date_time;
    const r = normalizarLote(l, 'BRL');
    assert.equal(r.proposals.length, 0);
    assert.equal(r.diagnostico.descartes.trecho_incompleto, 1);
});

test('companhia vendedora e bagagem vêm da oferta, nos dois jeitos de indexar', () => {
    const termo = (n, bag) => ({ marketing_carrier_designator: { carrier: 'LA', number: n }, handbags: { count: 1 }, ...(bag === undefined ? {} : { baggage: { count: bag } }) });
    for (const global of [true, false]) {
        const l = lote();
        const leg = l.flight_legs[0];
        l.flight_legs = [leg, leg, { ...leg }, { ...leg, origin: 'LIS', destination: 'GRU' }];
        l.tickets[0].segments = [{ flights: [2] }, { flights: [3] }];
        l.tickets[0].proposals = [{ id: 'p', agent_id: 7, price: { value: 10, currency_code: 'BRL' }, flight_terms: global ? { 2: termo('1', 1), 3: termo('2', 0) } : { 0: termo('1', 1), 1: termo('2', 0) } }];
        const p = normalizarLote(l, 'BRL').proposals[0];
        assert.deepEqual(p.segments.map((s) => s.flights[0].flight_number), ['LA1', 'LA2']);
        assert.equal(p.segments[0].flights[0].operating_carrier, 'TP');
        assert.deepEqual(p.baggage.handbags, { 0: 1, 1: 1 });
        assert.equal(p.baggage.baggage, null, 'mala só na ida não pode virar "despachada"');
        assert.equal(p.all_terms[0].termos, undefined);
    }
});

function resposta() {
    return { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, end() { return this; } };
}
const chamar = async (h, method, { query = {}, body } = {}) => {
    const r = resposta();
    await h({ method, query, body, headers: { 'x-forwarded-for': '1.2.3.4' } }, r);
    return r;
};
const corpo = { origin: 'GRU', destination: 'LIS', departure_date: '2027-03-10', return_date: '', adults: 1, children: 0, infants: 0, currency: 'BRL' };

async function comFornecedor(responder, fn) {
    const antes = { fetch: globalThis.fetch, t: process.env.AVIASALES_TOKEN, m: process.env.AVIASALES_MARKER };
    process.env.AVIASALES_TOKEN = 'tok-secreto';
    process.env.AVIASALES_MARKER = '123';
    const chamadas = [];
    globalThis.fetch = async (url, o) => { chamadas.push({ url: String(url), o }); return responder(String(url)); };
    try { await fn(chamadas); } finally {
        globalThis.fetch = antes.fetch;
        for (const [k, v] of [['AVIASALES_TOKEN', antes.t], ['AVIASALES_MARKER', antes.m]]) {
            if (v === undefined) delete process.env[k]; else process.env[k] = v;
        }
    }
}

test('/voos: busca, resultados e clique pela API nova', async () => {
    let fim = false;
    await comFornecedor((url) => {
        if (url.endsWith('/start')) return Response.json({ search_id: 'abc', results_url: 'https://r.exemplo.com' });
        if (url.endsWith('/results')) return Response.json([{ ...lote(), is_over: fim }]);
        return Response.json({ url: 'https://br.agencia.com/x', method: 'GET' });
    }, async (chamadas) => {
        const a = await chamar(buscar, 'POST', { body: { ...corpo, api_nova: true } });
        assert.equal(a.code, 202);
        assert.equal(JSON.stringify(a.body).includes('tok-secreto'), false);
        const enviado = JSON.parse(chamadas[0].o.body);
        assert.equal(enviado.signature, chamadas[0].o.headers['x-signature']);
        assert.equal(enviado.market_code, 'BR');
        assert.equal(chamadas[0].o.headers['x-user-ip'], '1.2.3.4');

        const uuid = a.body.search_id;
        const ler = (id, desde) => chamar(resultados, 'GET', { query: { uuid: id, desde: String(desde) } });
        const b = await ler(uuid, 5);
        assert.equal(b.body.proposals.length, 1);
        assert.equal(b.body.cursor, 99);
        assert.equal(b.body.completed, false);
        assert.equal(JSON.parse(chamadas[1].o.body).last_update_timestamp, 5);

        // Lista repetida não volta ao navegador nem encerra a busca cedo
        const rep = await ler(uuid, 99);
        assert.equal(rep.body.proposals.length, 0);
        assert.equal(rep.body.completed, false);

        // Passado o tempo de coleta, repetição encerra mesmo sem is_over
        const velha = selarBusca({ id: 'abc', base: 'https://r.exemplo.com', moeda: 'BRL', inicio: Date.now() - 61000 }, 'tok-secreto');
        assert.equal((await ler(velha, 99)).body.completed, true);

        // is_over encerra na hora, com a lista completa
        fim = true;
        const ult = await ler(uuid, 99);
        assert.equal(ult.body.completed, true);
        assert.equal(ult.body.proposals.length, 1);

        const c = await chamar(clicar, 'POST', { body: { search_id: uuid, terms_url: '48:0' } });
        assert.equal(c.body.url, 'https://br.agencia.com/x');
        assert.equal(chamadas.at(-1).url, 'https://r.exemplo.com/searches/abc/clicks/48%3A0');
        assert.equal((await chamar(clicar, 'POST', { body: { search_id: 'falso.selo', terms_url: 'x' } })).code, 400);
    });
});

test('API nova recusou: a busca segue pela antiga', async () => {
    await comFornecedor((url) => (url.includes('tickets-api')
        ? new Response('access denied', { status: 403 })
        : Response.json({ search_id: 'uuid-antigo' })), async (chamadas) => {
        const r = await chamar(buscar, 'POST', { body: { ...corpo, api_nova: true } });
        assert.equal(r.body.search_id, 'uuid-antigo');
        assert.equal(chamadas.length, 2);
    });
});

test('página legada, sem api_nova, nem encosta na API nova', async () => {
    await comFornecedor(() => Response.json({ search_id: 'uuid-antigo' }), async (chamadas) => {
        await chamar(buscar, 'POST', { body: corpo });
        assert.deepEqual(chamadas.map((c) => c.url), ['https://api.travelpayouts.com/v1/flight_search']);
        const antigo = await chamar(resultados, 'GET', { query: { uuid: 'uuid-antigo' } });
        assert.equal(antigo.code, 200);
        assert.match(chamadas.at(-1).url, /v1\/flight_search_results/);
    });
});
