// api/_lib/aviasales-v2.js - BENETRIP ADAPTER DA FLIGHT SEARCH API NOVA v1.1
// v1.1: lê is_over, o sinal de fim de busca da API.
// v1.0: primeira versão, usada só pela página de teste /voos-teste.
//
// Diferenças em relação à API antiga (api/flight-search.js): recebe
// market_code, assina também no cabeçalho e devolve os resultados num endereço
// próprio de cada busca. A documentação que lemos não lista todos os campos da
// resposta. Por isso a leitura aceita variações de nome e, quando falta um
// horário, preço ou trecho, o itinerário é DESCARTADO e contado no
// diagnóstico, nunca completado com valor suposto.

import { createHash, createHmac, timingSafeEqual } from 'crypto';

// ============================================================
// ASSINATURA: token + valores dos campos em ordem alfabética de nome,
// recursivamente, separados por ":" e passados por MD5.
// ============================================================
export function valoresOrdenados(valor) {
    if (Array.isArray(valor)) return valor.flatMap(valoresOrdenados);
    if (valor && typeof valor === 'object') {
        return Object.keys(valor).sort().flatMap((k) => valoresOrdenados(valor[k]));
    }
    return [String(valor)];
}

export function assinar(campos, token) {
    return createHash('md5').update([token, ...valoresOrdenados(campos)].join(':')).digest('hex');
}

export function montarBusca(p, marker) {
    const directions = [{ origin: p.origem, destination: p.destino, date: p.ida }];
    if (p.volta) directions.push({ origin: p.destino, destination: p.origem, date: p.volta });
    return {
        marker: String(marker),
        locale: 'pt-br',
        currency_code: p.moeda,
        market_code: 'BR',
        search_params: {
            directions,
            passengers: { adults: p.adultos, children: p.criancas, infants: p.bebes },
            trip_class: 'Y',
        },
    };
}

// ============================================================
// IDENTIFICADOR DA BUSCA
// O endereço dos resultados vem do fornecedor e precisa voltar em cada
// consulta. Vai assinado para ninguém usar o endpoint contra outro endereço.
// ============================================================
export function selarBusca(dados, segredo) {
    const corpo = Buffer.from(JSON.stringify(dados)).toString('base64url');
    return `${corpo}.${createHmac('sha256', segredo).update(corpo).digest('hex')}`;
}

export function abrirBusca(selo, segredo) {
    const [corpo, mac] = String(selo || '').split('.');
    if (!corpo || !mac) return null;
    const esperado = Buffer.from(createHmac('sha256', segredo).update(corpo).digest('hex'));
    const recebido = Buffer.from(mac);
    if (esperado.length !== recebido.length || !timingSafeEqual(esperado, recebido)) return null;
    try { return JSON.parse(Buffer.from(corpo, 'base64url').toString('utf8')); } catch { return null; }
}

export function baseDosResultados(resultsUrl) {
    const texto = String(resultsUrl || '').trim();
    if (!texto) return null;
    try {
        const url = new URL(/^[a-z]+:\/\//i.test(texto) ? texto : `https://${texto}`);
        return url.protocol === 'https:' ? url.origin : null;
    } catch { return null; }
}

// ============================================================
// LEITURA DA RESPOSTA
// ============================================================
function campo(obj, regex) {
    const chave = Object.keys(obj || {}).find((k) => regex.test(k) && obj[k] !== null && obj[k] !== '');
    return chave ? obj[chave] : undefined;
}

// Nome pode vir como texto ou por idioma ({ pt: ..., en: { default: ... } })
function texto(v) {
    if (typeof v === 'string') return v;
    if (!v || typeof v !== 'object') return '';
    for (const k of ['pt-br', 'pt', 'en', 'default', ...Object.keys(v)]) {
        const t = v[k] === undefined ? '' : texto(v[k]);
        if (t) return t;
    }
    return '';
}

function porId(lista, id, chaves) {
    if (!lista) return {};
    if (!Array.isArray(lista)) return lista[id] || {};
    return lista.find((x) => chaves.some((k) => String(x?.[k]) === String(id))) || {};
}

function lerPreco(preco, moedaPedida) {
    const objeto = preco && typeof preco === 'object';
    const valor = Number(objeto ? (preco.value ?? preco.amount) : preco);
    if (preco === null || preco === undefined || !Number.isFinite(valor) || valor <= 0) return null;
    return { valor, moeda: String((objeto && (preco.currency_code || preco.currency)) || moedaPedida).toUpperCase() };
}

function dataHora(v) {
    const m = String(v || '').match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
    return m ? { data: m[1], hora: m[2] } : null;
}

function lerTrecho(leg, airlines) {
    if (!leg) return null;
    const partida = dataHora(campo(leg, /^local_depart/));
    const chegada = dataHora(campo(leg, /^local_arriv/));
    const t0 = Number(campo(leg, /^depart\w*_(unix_)?timestamp$/));
    const t1 = Number(campo(leg, /^arriv\w*_(unix_)?timestamp$/));
    if (!leg.origin || !leg.destination || !partida || !chegada || !(t0 > 0) || !(t1 > t0)) return null;

    const op = leg.operating_carrier_designator || {};
    const mk = leg.marketing_carrier_designator || op;
    const codigo = mk.carrier || mk.airline_id || leg.marketing_carrier || leg.operating_carrier || '';
    const cia = porId(airlines, codigo, ['iata', 'code', 'id']);
    return {
        t0, t1,
        voo: {
            airline: codigo,
            airline_name: texto(cia.name) || codigo,
            flight_number: `${codigo}${mk.number || leg.number || ''}`,
            departure_airport: leg.origin,
            arrival_airport: leg.destination,
            departure_date: partida.data,
            departure_time: partida.hora,
            arrival_date: chegada.data,
            arrival_time: chegada.hora,
            duration: Math.round((t1 - t0) / 60),
            delay: 0,
            operating_carrier: op.carrier || codigo,
        },
    };
}

/**
 * Converte um lote da API nova para o formato que public/assets/js/voos.js já
 * consome (o mesmo de api/flight-results.js) e resume o que veio.
 */
export function normalizarLote(bruto, moeda) {
    const blocos = (Array.isArray(bruto) ? bruto : [bruto]).filter((b) => b && typeof b === 'object');
    const proposals = [];
    const agencias = {};
    const descartes = { trecho_incompleto: 0, sem_preco: 0, outra_moeda: 0 };
    let cursor = null;
    let acabou = false;
    let bilhetes = 0;
    let amostra = null;

    for (const b of blocos) {
        if (b.is_over === true) acabou = true;
        const ts = Number(b.last_update_timestamp);
        if (ts > 0) cursor = Math.max(cursor || 0, ts);
        const tickets = Array.isArray(b.tickets) ? b.tickets : [];
        bilhetes += tickets.length;
        if (!amostra && tickets.length) {
            amostra = { campos: Object.keys(b), bilhete: tickets[0], trecho: b.flight_legs?.[0] };
        }

        for (const t of tickets) {
            const terms = [];
            for (const p of t.proposals || []) {
                const preco = lerPreco(p.price, moeda);
                if (!preco || !p.id) { descartes.sem_preco++; continue; }
                const ag = porId(b.agents, p.agent_id, ['id', 'agent_id', 'gate_id']);
                const nome = texto(ag.label) || texto(ag.gate_name) || texto(ag.name) || `Agência ${p.agent_id}`;
                const chave = `${nome}|${preco.moeda}`;
                agencias[chave] = (agencias[chave] || 0) + 1;
                // Sem conversão própria: preço em outra moeda não entra na
                // lista, só no diagnóstico.
                if (preco.moeda !== moeda) { descartes.outra_moeda++; continue; }
                terms.push({
                    gate_id: String(p.agent_id),
                    gate_name: nome,
                    price: Math.round(preco.valor),
                    currency: moeda,
                    url: String(p.id),
                });
            }
            if (!terms.length) continue;
            terms.sort((x, y) => x.price - y.price);

            const segments = (t.segments || []).map((s, i) => {
                const trechos = (s.flights || []).map((idx) => lerTrecho(b.flight_legs?.[idx], b.airlines));
                if (!trechos.length || trechos.some((x) => !x)) return null;
                const pri = trechos[0];
                const ult = trechos[trechos.length - 1];
                return {
                    type: i === 0 ? 'ida' : 'volta',
                    flights: trechos.map((x) => x.voo),
                    stops: trechos.length - 1,
                    total_duration: Math.round((ult.t1 - pri.t0) / 60),
                    departure_airport: pri.voo.departure_airport,
                    arrival_airport: ult.voo.arrival_airport,
                    departure_date: pri.voo.departure_date,
                    departure_time: pri.voo.departure_time,
                    arrival_date: ult.voo.arrival_date,
                    arrival_time: ult.voo.arrival_time,
                };
            });
            if (!segments.length || segments.some((s) => !s)) { descartes.trecho_incompleto++; continue; }

            const maxStops = Math.max(...segments.map((s) => s.stops));
            proposals.push({
                sign: String(t.signature || t.id || ''),
                price: terms[0].price,
                currency: moeda,
                gate_id: terms[0].gate_id,
                gate_name: terms[0].gate_name,
                terms_url: terms[0].url,
                is_direct: maxStops === 0,
                max_stops: maxStops,
                total_duration: segments.reduce((n, s) => n + s.total_duration, 0),
                segments,
                carriers: [...new Set(segments.flatMap((s) => s.flights.map((f) => f.airline)).filter(Boolean))],
                baggage: null,
                all_terms: terms,
            });
        }
    }
    return { proposals, cursor, acabou, diagnostico: { bilhetes, agencias, descartes, amostra } };
}
