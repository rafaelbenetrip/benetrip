// api/voos-teste.js - BENETRIP TESTE DA FLIGHT SEARCH API NOVA v1.1
// v1.1: a busca termina quando a API informa is_over. Lote sem novidade não é
//       reenviado ao navegador (a API devolve a lista inteira a cada consulta).
// v1.0: endpoint TEMPORÁRIO da página /voos-teste. Usa AVIASALES_TOKEN e
//       AVIASALES_MARKER já configurados na Vercel, com market_code BR.
//       Não altera a busca de /voos. Apagar quando o teste terminar.
//
// POST ?acao=buscar | GET ?acao=resultados | POST ?acao=clique
// O clique só pode ser chamado por ação do usuário (regra da Travelpayouts).

import { assinar, montarBusca, selarBusca, abrirBusca, baseDosResultados, normalizarLote } from './_lib/aviasales-v2.js';
import { ipDaRequisicao } from './_lib/limite-ao-vivo.js';

const INICIO_URL = 'https://tickets-api.travelpayouts.com/search/affiliate/start';
// O fim normal é o is_over da API. Reserva: passado o tempo de coleta da
// documentação (30 a 60 segundos), uma consulta sem novidade encerra a busca.
const TEMPO_DE_COLETA_MS = 60 * 1000;
const PRAZO_CHAMADA_MS = 20 * 1000;

function cabecalhos(req, token, marker, assinatura) {
    return {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-affiliate-user-id': token,
        'x-signature': assinatura,
        'x-real-host': process.env.HOST || 'www.benetrip.com.br',
        'x-user-ip': ipDaRequisicao(req),
        marker: String(marker),
    };
}

async function falhaDoFornecedor(res, etapa, r) {
    const detalhe = (await r.text().catch(() => '')).trim().slice(0, 300);
    console.error(`[VoosTeste] ${etapa}: HTTP ${r.status} ${detalhe}`);
    const negado = r.status === 401 || r.status === 403;
    return res.status(502).json({
        error: negado
            ? `Acesso negado pela API nova (${r.status}): a conta pode não estar liberada ou a assinatura foi recusada.`
            : `A API nova respondeu ${r.status} em "${etapa}".`,
        etapa, status_fornecedor: r.status, detail: detalhe,
    });
}

export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    if (req.method === 'OPTIONS') return res.status(200).end();

    const token = process.env.AVIASALES_TOKEN;
    const marker = process.env.AVIASALES_MARKER;
    if (!token || !marker) return res.status(500).json({ error: 'AVIASALES_TOKEN ou AVIASALES_MARKER não configurados.' });

    const { acao } = req.query;
    const metodo = acao === 'resultados' ? 'GET' : 'POST';
    if (!['buscar', 'resultados', 'clique'].includes(acao)) return res.status(400).json({ error: 'Ação inválida.' });
    if (req.method !== metodo) return res.status(405).json({ error: 'Método não permitido.' });

    try {
        if (acao === 'buscar') return await buscar(req, res, token, marker);
        if (acao === 'resultados') return await resultados(req, res, token, marker);
        return await clique(req, res, token, marker);
    } catch (e) {
        console.error(`[VoosTeste] ${acao}:`, e.message);
        const prazo = e.name === 'TimeoutError';
        return res.status(prazo ? 504 : 500).json({ error: prazo ? 'A API nova demorou demais para responder.' : 'Erro interno no teste.' });
    }
}

async function buscar(req, res, token, marker) {
    const b = req.body || {};
    const iata = (v) => String(v || '').toUpperCase();
    const n = (v, min, max) => Math.min(max, Math.max(min, parseInt(v, 10) || min));
    const p = {
        origem: iata(b.origin), destino: iata(b.destination),
        ida: String(b.departure_date || ''), volta: String(b.return_date || ''),
        adultos: n(b.adults, 1, 9), criancas: n(b.children, 0, 6), bebes: n(b.infants, 0, 4),
        moeda: iata(b.currency || 'BRL'),
    };
    const data = /^\d{4}-\d{2}-\d{2}$/;
    if (![p.origem, p.destino, p.moeda].every((v) => /^[A-Z]{3}$/.test(v)) || !data.test(p.ida) || (p.volta && !data.test(p.volta))) {
        return res.status(400).json({ error: 'Origem, destino, datas ou moeda inválidos.' });
    }

    const corpo = montarBusca(p, marker);
    const assinatura = assinar(corpo, token);
    const r = await fetch(INICIO_URL, {
        method: 'POST',
        headers: cabecalhos(req, token, marker, assinatura),
        body: JSON.stringify({ signature: assinatura, ...corpo }),
        signal: AbortSignal.timeout(PRAZO_CHAMADA_MS),
    });
    if (!r.ok) return falhaDoFornecedor(res, 'início da busca', r);

    const d = await r.json();
    const base = baseDosResultados(d.results_url);
    if (!d.search_id || !base) {
        console.error('[VoosTeste] resposta inesperada, campos:', Object.keys(d || {}));
        return res.status(502).json({ error: 'A API nova aceitou a busca, mas não devolveu search_id e results_url.' });
    }
    return res.status(200).json({
        success: true,
        search_id: selarBusca({ id: d.search_id, base, moeda: p.moeda, inicio: Date.now() }, token),
    });
}

async function resultados(req, res, token, marker) {
    const busca = abrirBusca(req.query.uuid, token);
    if (!busca) return res.status(400).json({ error: 'Busca inválida.' });

    const corpo = { search_id: busca.id, last_update_timestamp: Math.max(0, parseInt(req.query.desde, 10) || 0) };
    const r = await fetch(`${busca.base}/search/affiliate/results`, {
        method: 'POST',
        headers: cabecalhos(req, token, marker, assinar({ marker: String(marker), ...corpo }, token)),
        body: JSON.stringify(corpo),
        signal: AbortSignal.timeout(PRAZO_CHAMADA_MS),
    });
    const semCorpo = r.status === 204 || r.status === 304;
    if (!r.ok && !semCorpo) return falhaDoFornecedor(res, 'resultados', r);

    const lote = normalizarLote(semCorpo ? [] : await r.json(), busca.moeda);
    const semNovidade = !lote.cursor || lote.cursor <= corpo.last_update_timestamp;
    // O último lote vai sempre completo, para nada se perder no fechamento.
    if (semNovidade && !lote.acabou) lote.proposals = [];
    return res.status(200).json({
        ...lote,
        currency: busca.moeda,
        total: lote.proposals.length,
        completed: lote.acabou || (semNovidade && Date.now() - busca.inicio > TEMPO_DE_COLETA_MS),
    });
}

async function clique(req, res, token, marker) {
    const busca = abrirBusca(req.body?.search_id, token);
    const proposta = String(req.body?.terms_url || '');
    if (!busca || !proposta || proposta.length > 300) return res.status(400).json({ error: 'Oferta inválida.' });

    const assinatura = assinar({ marker: String(marker), search_id: busca.id, proposal_id: proposta }, token);
    const r = await fetch(`${busca.base}/searches/${encodeURIComponent(busca.id)}/clicks/${encodeURIComponent(proposta)}`, {
        headers: cabecalhos(req, token, marker, assinatura),
        signal: AbortSignal.timeout(PRAZO_CHAMADA_MS),
    });
    if (!r.ok) return falhaDoFornecedor(res, 'link de reserva', r);

    const d = await r.json();
    if (!/^https?:\/\//i.test(d.url || '')) return res.status(502).json({ error: 'A API nova não devolveu o link de reserva.' });
    return res.status(200).json({ success: true, url: d.url, method: d.method || 'GET', params: d.params || {} });
}
