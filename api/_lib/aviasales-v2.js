// api/_lib/aviasales-v2.js - BENETRIP ADAPTER DA FLIGHT SEARCH API NOVA v2.0
// v2.0: passa a atender /voos (api/flight-search.js, flight-results.js e
//       flight-click.js). Inclui as chamadas ao fornecedor, a companhia que
//       vende o voo e a bagagem. A página de teste /voos-teste foi removida.
// v1.1: lê is_over, o sinal de fim de busca da API.
//
// Diferenças em relação à API antiga: recebe market_code (BR, para as agências
// abrirem no site brasileiro), assina também no cabeçalho e devolve os
// resultados num endereço próprio de cada busca. Quando falta um horário,
// preço ou trecho, o itinerário é DESCARTADO e contado no diagnóstico, nunca
// completado com valor suposto.

import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { ipDaRequisicao } from './limite-ao-vivo.js';

const INICIO_URL = 'https://tickets-api.travelpayouts.com/search/affiliate/start';
const PRAZO_INICIO_MS = 12 * 1000;
const PRAZO_CHAMADA_MS = 20 * 1000;
// O fim normal é o is_over da API. Reserva: passado o tempo de coleta da
// documentação (30 a 60 segundos), uma consulta sem novidade encerra a busca.
const TEMPO_DE_COLETA_MS = 60 * 1000;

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
            trip_class: p.classe || 'Y',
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

// Bagagem por trecho: só afirma quando todos os trechos dizem a mesma coisa.
// Trecho sem o dado, ou com e sem bagagem no mesmo bilhete, fica sem informação.
function lerBagagem(termos, tipo) {
    const n = termos.map((t) => t?.[tipo]?.count);
    if (!n.length || n.some((v) => typeof v !== 'number')) return null;
    if (n.every((v) => v > 0) || n.every((v) => v === 0)) return { ...n };
    return null;
}

// flight_terms é indexado pelo número do trecho em flight_legs ou pela posição
// dentro do bilhete. A documentação não diz qual, então o próprio lote decide:
// chave maior que o número de trechos do bilhete só existe no primeiro caso.
function termosPorIndiceGlobal(tickets) {
    return tickets.some((t) => {
        const total = (t.segments || []).reduce((n, s) => n + (s.flights || []).length, 0);
        return (t.proposals || []).some((p) => Object.keys(p.flight_terms || {}).some((k) => Number(k) >= total));
    });
}

function lerTrecho(leg, airlines, termo) {
    if (!leg) return null;
    const partida = dataHora(campo(leg, /^local_depart/));
    const chegada = dataHora(campo(leg, /^local_arriv/));
    const t0 = Number(campo(leg, /^depart\w*_(unix_)?timestamp$/));
    const t1 = Number(campo(leg, /^arriv\w*_(unix_)?timestamp$/));
    if (!leg.origin || !leg.destination || !partida || !chegada || !(t0 > 0) || !(t1 > t0)) return null;

    const op = leg.operating_carrier_designator || {};
    const mk = termo?.marketing_carrier_designator || leg.marketing_carrier_designator || op;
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

    for (const b of blocos) {
        if (b.is_over === true) acabou = true;
        const ts = Number(b.last_update_timestamp);
        if (ts > 0) cursor = Math.max(cursor || 0, ts);
        const tickets = Array.isArray(b.tickets) ? b.tickets : [];
        bilhetes += tickets.length;
        const indiceGlobal = termosPorIndiceGlobal(tickets);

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
                    termos: p.flight_terms || {},
                });
            }
            if (!terms.length) continue;
            terms.sort((x, y) => x.price - y.price);

            const termos = terms[0].termos;
            terms.forEach((x) => { delete x.termos; });
            const usados = [];
            let posicao = 0;

            const segments = (t.segments || []).map((s, i) => {
                const trechos = (s.flights || []).map((idx) => {
                    const termo = termos[indiceGlobal ? idx : posicao];
                    posicao++;
                    usados.push(termo);
                    return lerTrecho(b.flight_legs?.[idx], b.airlines, termo);
                });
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
                baggage: { handbags: lerBagagem(usados, 'handbags'), baggage: lerBagagem(usados, 'baggage') },
                all_terms: terms,
            });
        }
    }
    return { proposals, cursor, acabou, diagnostico: { bilhetes, agencias, descartes } };
}

// ============================================================
// CHAMADAS AO FORNECEDOR
// ============================================================
function credenciais() {
    const token = process.env.AVIASALES_TOKEN;
    const marker = process.env.AVIASALES_MARKER;
    if (!token || !marker) throw new Error('AVIASALES_TOKEN ou AVIASALES_MARKER não configurados');
    return { token, marker: String(marker) };
}

function cabecalhos(req, { token, marker }, assinatura) {
    return {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-affiliate-user-id': token,
        'x-signature': assinatura,
        'x-real-host': process.env.HOST || 'www.benetrip.com.br',
        'x-user-ip': ipDaRequisicao(req),
        marker,
    };
}

async function conferir(r, etapa) {
    if (r.ok) return;
    const detalhe = (await r.text().catch(() => '')).trim().slice(0, 300);
    const erro = new Error(`API nova respondeu ${r.status} em ${etapa}: ${detalhe}`);
    erro.status = r.status;
    throw erro;
}

/** search_id da API nova é selado e tem ponto; o da antiga é um UUID puro. */
export function ehBuscaNova(searchId) {
    return String(searchId || '').includes('.');
}

/** Inicia a busca e devolve o search_id selado. Lança erro se a API recusar. */
export async function iniciarBuscaNova(req, p) {
    const cred = credenciais();
    const corpo = montarBusca(p, cred.marker);
    const assinatura = assinar(corpo, cred.token);
    const r = await fetch(INICIO_URL, {
        method: 'POST',
        headers: cabecalhos(req, cred, assinatura),
        body: JSON.stringify({ signature: assinatura, ...corpo }),
        signal: AbortSignal.timeout(PRAZO_INICIO_MS),
    });
    await conferir(r, 'início da busca');
    const d = await r.json();
    const base = baseDosResultados(d.results_url);
    if (!d.search_id || !base) throw new Error('API nova não devolveu search_id e results_url');
    return selarBusca({ id: d.search_id, base, moeda: p.moeda, inicio: Date.now() }, cred.token);
}

/** Lê o lote atual. Devolve null se o identificador for inválido. */
export async function lerResultadosNovos(req, searchId, desde) {
    const cred = credenciais();
    const busca = abrirBusca(searchId, cred.token);
    if (!busca) return null;

    const corpo = { search_id: busca.id, last_update_timestamp: Math.max(0, parseInt(desde, 10) || 0) };
    const r = await fetch(`${busca.base}/search/affiliate/results`, {
        method: 'POST',
        headers: cabecalhos(req, cred, assinar({ marker: cred.marker, ...corpo }, cred.token)),
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(PRAZO_CHAMADA_MS),
    });
    const semCorpo = r.status === 204 || r.status === 304;
    if (!semCorpo) await conferir(r, 'resultados');

    const lote = normalizarLote(semCorpo ? [] : await r.json(), busca.moeda);
    // A API devolve a lista inteira a cada consulta: sem novidade, não reenvia
    // ao navegador. O último lote vai sempre completo, para nada se perder.
    const semNovidade = !lote.cursor || lote.cursor <= corpo.last_update_timestamp;
    if (semNovidade && !lote.acabou) lote.proposals = [];
    return {
        ...lote,
        moeda: busca.moeda,
        completa: lote.acabou || (semNovidade && Date.now() - busca.inicio > TEMPO_DE_COLETA_MS),
    };
}

/** Link de reserva. Só por clique do usuário (regra da Travelpayouts). */
export async function gerarLinkNovo(req, searchId, proposta) {
    const cred = credenciais();
    const busca = abrirBusca(searchId, cred.token);
    if (!busca || !proposta || String(proposta).length > 300) return null;

    const assinatura = assinar({ marker: cred.marker, search_id: busca.id, proposal_id: proposta }, cred.token);
    const r = await fetch(`${busca.base}/searches/${encodeURIComponent(busca.id)}/clicks/${encodeURIComponent(proposta)}`, {
        headers: cabecalhos(req, cred, assinatura),
        signal: AbortSignal.timeout(PRAZO_CHAMADA_MS),
    });
    await conferir(r, 'link de reserva');
    const d = await r.json();
    if (!/^https?:\/\//i.test(d.url || '')) throw new Error('API nova não devolveu o link de reserva');
    return d;
}
