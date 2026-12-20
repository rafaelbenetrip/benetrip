// api/search-destinations.js - VERSÃO MULTI-CONTINENTE v3.10
// v3.10: campo `domestico` em cada destino (mesmo país da origem; null sem
//        país de origem). Pedido com fonte 'destinos-baratos' passa pelo limite
//        diário da busca ao vivo (api/_lib/limite-ao-vivo.js); as outras
//        ferramentas seguem sem limite.
// v3.9: geo parcial do frontend é completado pela tabela de aeroportos
//       (sem isso, origens do autocomplete novo rodavam só a busca GLOBAL)
// v3.7: ESTRATÉGIA UNIFICADA DE BUSCAS
// - Todos os escopos usam o mesmo conjunto amplo de buscas
// - Filtro nacional/internacional acontece APENAS na consolidação
// - "Internacional" nunca terá menos resultados que "tanto faz" (menos domésticos)
// - Estratégia por continente otimizada para maximizar destinos
// - Nacional: buscas focadas (GLOBAL + PAÍS) — sem desperdício de chamadas
//
// v3.6: FIX origens kgmid, safety net, fallback geo
// v3.5: GEO VINDO DO FRONTEND
// v3.4: SUPORTE A ESCOPO "NACIONAL"
// v3.3: SUPORTE A KGMID como departure_id
// v3.2: BUSCA EM MÚLTIPLOS CONTINENTES

import { readFileSync } from 'fs';
import { join } from 'path';
import { avaliarIdentidade, identidadeQuebrada } from './_lib/destination-identity.js';
import { verificarERegistrar, MENSAGEM_LIMITE } from './_lib/limite-ao-vivo.js';

export const maxDuration = 60;

// ============================================================
// MAPEAMENTO DE CONTINENTES/REGIÕES PARA BUSCA
// ============================================================
const CONTINENTES_KGMID = {
    'america_sul':     '/m/0dg3n1',
    'america_norte':   '/m/059g4',
    'america_central': '/m/0261m',
    'europa':          '/m/02j9z',
    'asia':            '/m/0j0k',
    'africa':          '/m/0dv5r',
    'oceania':         '/m/05nrg',
};

// ============================================================
// v3.7: ESTRATÉGIA UNIFICADA — Quais continentes buscar por região de origem
// Ordem: do mais provável ao menos provável para aquela origem
// Usado tanto para "tanto_faz" quanto para "internacional"
// ============================================================
const ESTRATEGIA_BUSCAS = {
    'america_sul': {
        continentes: ['america_sul', 'america_central', 'america_norte', 'europa'],
        descricao: 'América do Sul → Sul, Caribe, Norte, Europa'
    },
    'america_norte': {
        continentes: ['america_norte', 'america_central', 'europa', 'america_sul', 'asia'],
        descricao: 'América do Norte → Norte, Caribe, Europa, Sul, Ásia'
    },
    'america_central': {
        continentes: ['america_central', 'america_sul', 'america_norte', 'europa'],
        descricao: 'Caribe → Caribe, Sul, Norte, Europa'
    },
    'europa': {
        continentes: ['europa', 'africa', 'asia', 'america_norte', 'america_sul'],
        descricao: 'Europa → Europa, África, Ásia, América do Norte, América do Sul'
    },
    'asia': {
        continentes: ['asia', 'oceania', 'europa', 'africa', 'america_norte'],
        descricao: 'Ásia → Ásia, Oceania, Europa, África, América do Norte'
    },
    'africa': {
        continentes: ['africa', 'europa', 'asia', 'america_sul'],
        descricao: 'África → África, Europa, Ásia, América do Sul'
    },
    'oceania': {
        continentes: ['oceania', 'asia', 'america_norte', 'europa'],
        descricao: 'Oceania → Oceania, Ásia, América do Norte, Europa'
    },
};

// ============================================================
// PREFERÊNCIA DO VIAJANTE → FILTRO TEMÁTICO DO PROVEDOR
//
// `interests` é parâmetro do motor google_travel_explore e tem conjunto
// fechado de valores: "relax" é palavra da Benetrip e não existe do lado
// do provedor, então traduzir é obrigatório. A questão é PARA O QUÊ.
//
// O filtro não decide só quais destinos voltam: o provedor devolve cada
// destino já ILUSTRADO pelo tema. Com relax -> beaches, Belo Horizonte vinha
// com foto de praia, e a mesma cidade trocava de foto quando o viajante
// mudava a preferência.
//
// "Relax" para um viajante brasileiro pode ser serra, campo, pousada ou
// praia. Reduzir tudo isso a "praia" era escolha nossa, não imposição do
// provedor, e decidia por praia sem que ninguém tivesse pedido praia. Agora
// relax não tem tradução temática, como já era o caso de urbano: vale a
// busca ampla.
//
// A preferência não se perde. Ela chega inteira ao ranqueador, em
// api/rank-destinations.js, que é onde a personalização acontece de fato —
// o filtro aqui era uma segunda aplicação, mais grosseira, do mesmo dado.
//
// Aventura e cultura seguem traduzidos: "trilha" e "museu" atravessam a
// tradução sem virar outra coisa.
// ============================================================
export const INTERESSE_PADRAO = 'popular';

export const INTERESTS_MAP = {
    relax: INTERESSE_PADRAO,
    aventura: 'outdoors',
    cultura: 'museums',
    urbano: INTERESSE_PADRAO,
};

// Duas ou mais preferências não têm tradução possível: o provedor aceita um
// tema só, e eleger um deles descartaria o outro em silêncio.
export function resolverInterests(prefArray) {
    const prefs = Array.isArray(prefArray) ? prefArray.filter(Boolean) : [];
    if (prefs.length !== 1) return INTERESSE_PADRAO;
    return INTERESTS_MAP[prefs[0]] || INTERESSE_PADRAO;
}

function getChaveContinente(continente) {
    const mapeamento = {
        'América do Sul': 'america_sul',
        'América do Norte': 'america_norte',
        'América Central': 'america_central',
        'Europa': 'europa',
        'Ásia': 'asia',
        'África': 'africa',
        'Oceania': 'oceania',
    };
    return mapeamento[continente] || 'america_sul';
}

// ============================================================
// LOOKUP IATA — fallback quando frontend não envia origemGeo
// ============================================================
let IATA_LOOKUP = null;

function getIataLookup() {
    if (IATA_LOOKUP) return IATA_LOOKUP;
    try {
        const filePath = join(process.cwd(), 'public', 'data', 'iata_geo_lookup.json');
        IATA_LOOKUP = JSON.parse(readFileSync(filePath, 'utf-8'));
        console.log(`[Lookup] ${Object.keys(IATA_LOOKUP).length} aeroportos carregados`);
    } catch (err) {
        console.error('[Lookup] Erro ao carregar iata_geo_lookup.json:', err.message);
        IATA_LOOKUP = {
            "GRU": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "GIG": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "CNF": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "SSA": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "BSB": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "REC": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "FOR": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "POA": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "CWB": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "VCP": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "CGH": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
            "SDU": { "codigo_pais": "BR", "pais": "Brasil", "kgmid_pais": "/m/015fr", "continente": "América do Sul", "kgmid_continente": "/m/0dg3n1" },
        };
    }
    return IATA_LOOKUP;
}

// ============================================================
// RESOLVER GEO (v3.9)
//
// O geo decide quantas buscas rodam: sem kgmid_pais e continente sobra só a
// busca GLOBAL. Desde que o autocomplete passou a vir da API places2
// (benetrip-places.js), o frontend manda país e código do país mas NÃO manda
// kgmid_pais, continente nem kgmid_continente. Confiar nesse geo parcial
// derrubava a busca de ~6 chamadas para 1 (SAO: 72 destinos em vez de 321).
//
// Agora o geo do frontend é a camada de cima e a tabela de aeroportos
// preenche o que vier vazio: primeiro pelo aeroporto de origem, e se ele não
// estiver na tabela (ou for kgmid), por qualquer aeroporto do mesmo país.
// ============================================================
const GEO_CAMPOS = ['codigo_pais', 'pais', 'kgmid_pais', 'continente', 'kgmid_continente'];

const KGMID_FALLBACK = {
    '/m/022pfm': 'GRU',
    '/m/06gmr':  'GIG',
    '/m/01hhpg': 'CNF',
    '/m/01ky2c': 'BSB',
    '/m/01nmhq': 'SSA',
    '/m/04cjn':  'GIG',
};

let GEO_POR_PAIS = null;
function geoPorCodigoPais(codigoPais) {
    if (!codigoPais) return null;
    if (!GEO_POR_PAIS) {
        GEO_POR_PAIS = {};
        for (const geo of Object.values(getIataLookup())) {
            if (geo?.codigo_pais && geo.kgmid_pais && !GEO_POR_PAIS[geo.codigo_pais]) {
                GEO_POR_PAIS[geo.codigo_pais] = geo;
            }
        }
    }
    return GEO_POR_PAIS[codigoPais.toUpperCase()] || null;
}

function iataDaOrigem(origemCode) {
    if (/^[A-Z]{3}$/i.test(origemCode)) return origemCode.toUpperCase();
    if (/^[A-Z]{3}(,[A-Z]{3})+$/i.test(origemCode)) return origemCode.split(',')[0].toUpperCase();
    if (origemCode.startsWith('/m/')) return KGMID_FALLBACK[origemCode] || null;
    return null;
}

export function resolveGeo(origemCode, origemGeoFromFrontend) {
    const front = {};
    if (origemGeoFromFrontend && typeof origemGeoFromFrontend === 'object') {
        for (const campo of GEO_CAMPOS) {
            const v = origemGeoFromFrontend[campo];
            if (typeof v === 'string' && v.trim()) front[campo] = v.trim();
        }
    }

    // Geo da tabela: pelo aeroporto, desde que não contradiga o país que o
    // frontend informou; senão, pelo país.
    const lookup = getIataLookup();
    const iata = iataDaOrigem(origemCode);
    let tabela = iata ? lookup[iata] || null : null;
    if (tabela && front.codigo_pais && tabela.codigo_pais !== front.codigo_pais.toUpperCase()) tabela = null;
    if (!tabela) tabela = geoPorCodigoPais(front.codigo_pais);

    if (!tabela && !front.pais) {
        console.warn(`[Geo] ⚠️ Não foi possível resolver geo para ${origemCode}`);
        return null;
    }

    const geo = {};
    for (const campo of GEO_CAMPOS) geo[campo] = front[campo] || tabela?.[campo] || '';
    const completados = GEO_CAMPOS.filter(c => !front[c] && geo[c]);
    console.log(`[Geo] ${origemCode} → ${geo.pais || '?'} / ${geo.continente || '?'}` +
        (completados.length ? ` (completado pela tabela: ${completados.join(', ')})` : ''));
    return geo;
}

// ============================================================
// BUSCA INDIVIDUAL no SearchAPI
// ============================================================
async function searchTravelExplore(params, label) {
    const fullParams = {
        engine: 'google_travel_explore',
        api_key: process.env.SEARCHAPI_KEY,
        gl: 'br',
        hl: 'pt-BR',
        ...params,
    };

    const queryParts = [];
    Object.entries(fullParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
            const encodedKey = encodeURIComponent(k);
            const encodedValue = encodeURIComponent(String(v)).replace(/%2C/gi, ',');
            queryParts.push(`${encodedKey}=${encodedValue}`);
        }
    });
    const urlString = `https://www.searchapi.io/api/v1/search?${queryParts.join('&')}`;
    const startTime = Date.now();

    try {
        const response = await fetch(urlString, {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
        });
        const elapsed = Date.now() - startTime;

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`[SearchAPI][${label}] HTTP ${response.status} (${elapsed}ms):`, errorText);
            return { destinations: [], error: `HTTP ${response.status}`, elapsed, label };
        }

        const data = await response.json();
        const count = (data.destinations || []).length;
        console.log(`[SearchAPI][${label}] ${count} destinos (${elapsed}ms)`);
        return { destinations: data.destinations || [], error: null, elapsed, label };
    } catch (err) {
        const elapsed = Date.now() - startTime;
        console.error(`[SearchAPI][${label}] Erro (${elapsed}ms):`, err.message);
        return { destinations: [], error: err.message, elapsed, label };
    }
}

// ============================================================
// v3.8: MONTAR BUSCAS — "todos" é SUPERSET de nacional e internacional
//
// O escopo nacional buscava no `geo.kgmid_continente` (id que vem do JSON de
// cidades, ex.: /m/06n3y para a América do Sul) enquanto "todos" buscava no id
// da tabela CONTINENTES_KGMID (/m/0dg3n1). Sendo ids diferentes, o fornecedor
// devolvia conjuntos diferentes e destinos nacionais baratos apareciam só na
// busca nacional — quebrando a promessa de que "Todos" contém tudo.
//
// Agora TODO escopo executa o núcleo comum (GLOBAL + PAÍS + continente do geo)
// e os escopos amplos acrescentam os continentes da estratégia. Como o filtro
// nacional/internacional só acontece na consolidação, vale por construção:
//     resultados("todos") ⊇ resultados("nacional") ∪ resultados("internacional")
// ============================================================
export function montarBuscas(baseParams, geo, escopoDestino) {
    const buscas = [];
    const arrivalIdsVistos = new Set();

    // Evita gastar chamada repetida no mesmo arrival_id
    const adicionar = (arrivalId, label) => {
        const chave = arrivalId || '__GLOBAL__';
        if (arrivalIdsVistos.has(chave)) return false;
        arrivalIdsVistos.add(chave);
        const params = { ...baseParams };
        if (arrivalId) params.arrival_id = arrivalId;
        buscas.push({ params, label });
        return true;
    };

    // ─── NÚCLEO COMUM A TODOS OS ESCOPOS ───
    adicionar(null, 'GLOBAL');
    if (geo?.kgmid_pais) adicionar(geo.kgmid_pais, `PAÍS ${geo.pais}`);
    // O continente do geo entra em QUALQUER escopo: é a busca que garante o
    // superset, já que o escopo nacional depende dela.
    if (geo?.kgmid_continente) adicionar(geo.kgmid_continente, `CONTINENTE ${geo.continente || '?'} (geo)`);

    if (escopoDestino === 'nacional') {
        console.log(`🏠 Modo NACIONAL: ${buscas.length} buscas (GLOBAL + PAÍS + CONTINENTE → filtro doméstico na consolidação)`);
        return buscas;
    }

    // ─── ESCOPOS AMPLOS: continentes da estratégia por região de origem ───
    if (geo?.continente) {
        const chave = getChaveContinente(geo.continente);
        const estrategia = ESTRATEGIA_BUSCAS[chave];
        if (estrategia) {
            console.log(`🌍 Estratégia de continentes: ${estrategia.descricao}`);
            for (const ck of estrategia.continentes.slice(0, 5)) {
                const kgmid = CONTINENTES_KGMID[ck];
                if (kgmid) adicionar(kgmid, ck.toUpperCase().replace('_', ' '));
            }
        }
    }

    const escopoTxt = escopoDestino === 'internacional' ? 'INTERNACIONAL' : 'TANTO FAZ';
    console.log(`✈️ Modo ${escopoTxt}: ${buscas.length} buscas (núcleo comum + continentes → filtro na consolidação)`);
    return buscas;
}

// ============================================================
// HANDLER PRINCIPAL
// ============================================================
export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Apenas POST' });

    try {
        const { origem, dataIda, dataVolta, preferencias, moeda, escopoDestino, origemGeo: origemGeoBody, fonte } = req.body;

        if (!origem || typeof origem !== 'string') {
            return res.status(400).json({
                error: 'Origem obrigatória',
                exemplo: { origem: 'GRU', dataIda: '2026-03-15', dataVolta: '2026-03-22' }
            });
        }

        const origemRaw = origem.trim();
        const isKgmid = origemRaw.startsWith('/m/');
        const isIata = /^[A-Z]{3}$/i.test(origemRaw);
        const isMultiIata = /^[A-Z]{3}(,[A-Z]{3})+$/i.test(origemRaw);
        
        if (!isKgmid && !isIata && !isMultiIata) {
            return res.status(400).json({
                error: 'Código de origem inválido',
                message: 'Use código IATA (ex: GRU), múltiplos (ex: GRU,CGH,VCP) ou kgmid (ex: /m/022pfm)'
            });
        }
        
        const origemCode = isKgmid ? origemRaw : origemRaw.toUpperCase();

        // Busca ao vivo da página /destinos-baratos: teto diário por IP e total
        if (fonte === 'destinos-baratos') {
            const limite = await verificarERegistrar({ pagina: 'destinos-baratos', req, origem: origemCode });
            if (!limite.permitido) {
                console.warn(`⛔ Limite da busca ao vivo (${limite.motivo}) para ${origemCode}`);
                res.setHeader('Cache-Control', 'no-store');
                return res.status(429).json({ success: false, error: 'limite', motivo: limite.motivo, message: MENSAGEM_LIMITE });
            }
        }

        if (!process.env.SEARCHAPI_KEY) {
            return res.status(500).json({
                error: 'SEARCHAPI_KEY não configurada',
                message: 'Configure em Vercel → Settings → Environment Variables'
            });
        }

        const currencyCode = (moeda && /^[A-Z]{3}$/.test(moeda)) ? moeda : 'BRL';
        const apenasInternacional = escopoDestino === 'internacional';
        const apenasNacional = escopoDestino === 'nacional';
        const escopoLabel = apenasInternacional ? 'INTERNACIONAL' : apenasNacional ? 'NACIONAL' : 'TODOS';
        console.log(`\n${'='.repeat(60)}`);
        console.log(`💱 Moeda: ${currencyCode} | Escopo: ${escopoLabel} | Tipo: ${isKgmid ? 'KGMID' : isMultiIata ? 'MULTI_IATA' : 'IATA'}`);

        // Resolve geo
        const geo = resolveGeo(origemCode, origemGeoBody);
        console.log(`🔍 Origem: ${origemCode} | País: ${geo?.pais || '?'} | Continente: ${geo?.continente || '?'}`);

        // ─── SAFETY NET: Escopo filtrado exige geo ───
        if (!geo && (apenasInternacional || apenasNacional)) {
            console.error(`❌ SAFETY NET: Geo não resolvido para ${origemCode} — impossível filtrar ${escopoLabel}`);
            return res.status(404).json({
                error: 'Não foi possível determinar o país de origem',
                message: `Para buscar destinos ${apenasInternacional ? 'internacionais' : 'nacionais'}, precisamos identificar seu país de origem. Tente selecionar um aeroporto específico.`,
                _debug: { origemCode, isKgmid, escopoDestino, geoResolvido: false }
            });
        }
        if ((apenasInternacional || apenasNacional) && geo && !geo.pais) {
            console.error(`❌ SAFETY NET: Geo sem campo 'pais' para ${origemCode}`);
            return res.status(404).json({
                error: 'País de origem não identificado',
                message: `Não conseguimos identificar o país de origem. Tente selecionar um aeroporto específico.`,
                _debug: { origemCode, geo, escopoDestino }
            });
        }

        // Preferências → interests
        let prefArray = [];
        if (Array.isArray(preferencias)) prefArray = preferencias;
        else if (typeof preferencias === 'string') prefArray = preferencias.split(',').filter(Boolean);
        const interests = resolverInterests(prefArray);
        console.log(`🎯 Preferências: [${prefArray.join(', ')}] → interests: ${interests}`);

        // Parâmetros base
        const baseParams = { departure_id: origemCode, interests, currency: currencyCode };
        if (dataIda && dataVolta) {
            baseParams.time_period = `${dataIda}..${dataVolta}`;
            console.log(`📅 Datas: ${dataIda} → ${dataVolta}`);
        } else if (dataIda) {
            baseParams.time_period = dataIda;
        }

        // ============================================================
        // v3.7: MONTAR E EXECUTAR BUSCAS
        // ============================================================
        const buscasConfig = montarBuscas(baseParams, geo, escopoDestino);
        const startTime = Date.now();

        console.log(`📡 ${buscasConfig.length} buscas paralelas:`);
        buscasConfig.forEach((b, i) => console.log(`   ${i + 1}. ${b.label}`));

        // Executa todas em paralelo
        const searchPromises = buscasConfig.map(b => searchTravelExplore(b.params, b.label));
        
        let results = [];
        try {
            results = await Promise.all(searchPromises);
        } catch (err) {
            console.error('❌ Erro paralelo:', err);
            results = searchPromises.map(() => ({ destinations: [], error: 'Falha', elapsed: 0, label: '?' }));
        }
        results = results.map(r => r || { destinations: [], error: 'Resposta inválida', elapsed: 0, label: '?' });
        const totalTime = Date.now() - startTime;

        // ============================================================
        // v3.7: CONSOLIDAÇÃO UNIFICADA
        // Filtro nacional/internacional acontece aqui, não na seleção de buscas
        // ============================================================
        const allDestinations = new Map();
        const paisOrigem = geo?.pais?.toLowerCase() || '';

        // Safety check adicional
        if (!paisOrigem && (apenasInternacional || apenasNacional)) {
            console.error(`❌ CRITICAL: paisOrigem vazio na consolidação com escopo ${escopoLabel}`);
            return res.status(404).json({
                error: 'Erro interno',
                message: 'Não foi possível filtrar destinos. Tente novamente.',
                _debug: { paisOrigem: '(vazio)', escopoDestino }
            });
        }

        let totalBruto = 0;
        let filtradosDomestico = 0;
        let filtradosInternacional = 0;

        function addDestinations(destinations, source) {
            if (!destinations || !Array.isArray(destinations)) return;
            for (const dest of destinations) {
                if (!dest || !dest.name || !dest.country) continue;
                totalBruto++;

                const destCountry = (dest.country || '').toLowerCase();
                const isDestinoDomestico = paisOrigem && destCountry === paisOrigem;

                // ─── FILTRO POR ESCOPO (único ponto de filtragem) ───
                if (apenasInternacional && isDestinoDomestico) {
                    filtradosDomestico++;
                    continue;
                }
                if (apenasNacional && !isDestinoDomestico) {
                    filtradosInternacional++;
                    continue;
                }

                const key = `${(dest.name || '').toLowerCase()}_${destCountry}`;
                const flightPrice = dest.flight?.price ?? 0;

                if (!allDestinations.has(key)) {
                    allDestinations.set(key, {
                        name: dest.name,
                        primary_airport: dest.primary_airport || '',
                        country: dest.country,
                        domestico: paisOrigem ? Boolean(isDestinoDomestico) : null,
                        coordinates: dest.coordinates || null,
                        image: dest.image || '',
                        flight: {
                            airport_code: dest.flight?.airport_code || dest.primary_airport || '',
                            price: dest.flight?.price || 0,
                            stops: dest.flight?.stops || 0,
                            flight_duration_minutes: dest.flight?.flight_duration_minutes || 0,
                            airline_name: dest.flight?.airline_name || ''
                        },
                        avg_cost_per_night: dest.avg_cost_per_night || 0,
                        outbound_date: dest.outbound_date || null,
                        return_date: dest.return_date || null,
                        _sources: [source],
                        _source_count: 1,
                    });
                } else {
                    const existing = allDestinations.get(key);
                    if (!existing._sources.includes(source)) {
                        existing._sources.push(source);
                        existing._source_count++;
                    }
                    if (flightPrice > 0 && (existing.flight.price === 0 || flightPrice < existing.flight.price)) {
                        // Preço e datas vêm sempre da MESMA oferta: trocar só o
                        // preço deixaria o card mostrando a data de outra tarifa.
                        existing.flight = {
                            airport_code: dest.flight?.airport_code || dest.primary_airport || '',
                            price: dest.flight?.price || 0,
                            stops: dest.flight?.stops || 0,
                            flight_duration_minutes: dest.flight?.flight_duration_minutes || 0,
                            airline_name: dest.flight?.airline_name || ''
                        };
                        existing.outbound_date = dest.outbound_date || null;
                        existing.return_date = dest.return_date || null;
                    }
                }
            }
        }

        results.forEach((result, idx) => {
            const label = buscasConfig[idx]?.label || `busca_${idx}`;
            addDestinations(result.destinations, label);
        });

        // ============================================================
        // IDENTIDADE DO DESTINO
        //
        // O provedor devolve nome, país, aeroporto e coordenada como campos
        // independentes: nada garante que os quatro descrevam o mesmo lugar.
        // Aqui o par destino/aeroporto é conferido contra a tabela de
        // aeroportos que o projeto já mantém.
        //
        // Aeroporto em país diferente do destino é comum e legítimo (Foz do
        // Iguaçu/Puerto Iguazú), então vira ROTULO no card, não descarte.
        // Descarte só quando a coordenada do destino cai fora do continente
        // do aeroporto: aí o registro está quebrado e a tarifa não é daquele
        // lugar.
        // ============================================================
        const lookupIata = getIataLookup();
        let descartadosPorIdentidade = 0;
        for (const [key, dest] of allDestinations) {
            const identidade = avaliarIdentidade(dest, lookupIata);
            if (identidadeQuebrada(identidade)) {
                console.warn(`🚫 Identidade quebrada: ${dest.name} (${dest.country}) @${identidade.coordenadas} não fica em ${identidade.continenteAeroporto}, continente de ${identidade.aeroporto}`);
                allDestinations.delete(key);
                descartadosPorIdentidade++;
                continue;
            }
            if (identidade.aeroportoEmOutroPais) {
                console.log(`🛬 ${dest.name} (${dest.country}) usa ${identidade.aeroporto}, que fica em ${identidade.paisAeroporto}`);
            }
            dest._identidade = identidade;
        }
        if (descartadosPorIdentidade > 0) {
            console.warn(`🚫 ${descartadosPorIdentidade} destino(s) descartado(s) por par destino/aeroporto inconsistente`);
        }

        // Ordenar por preço
        const consolidated = Array.from(allDestinations.values()).sort((a, b) => {
            if (a.flight.price === 0 && b.flight.price === 0) return 0;
            if (a.flight.price === 0) return 1;
            if (b.flight.price === 0) return -1;
            return a.flight.price - b.flight.price;
        });

        // ─── LOG DE CONSOLIDAÇÃO ───
        console.log(`📊 Consolidação:`);
        console.log(`   Bruto (todas as buscas): ${totalBruto} destinos`);
        if (apenasInternacional) console.log(`   Filtrados (domésticos removidos): ${filtradosDomestico}`);
        if (apenasNacional) console.log(`   Filtrados (internacionais removidos): ${filtradosInternacional}`);
        console.log(`   Únicos após deduplicação: ${consolidated.length}`);

        // Detalhes por busca
        results.forEach((r, i) => {
            const label = buscasConfig[i]?.label || `busca_${i}`;
            const count = r.destinations?.length || 0;
            const tempo = r.elapsed || 0;
            const erro = r.error ? ` ⚠️ ${r.error}` : '';
            console.log(`   [${label}] ${count} destinos (${tempo}ms)${erro}`);
        });

        if (consolidated.length === 0) {
            let mensagemErro;
            if (apenasNacional) {
                mensagemErro = `Nenhum destino doméstico encontrado em ${geo?.pais || 'seu país'}. Tente incluir destinos internacionais ou ajuste datas/orçamento.`;
            } else if (apenasInternacional) {
                mensagemErro = `Nenhum voo internacional encontrado saindo de ${geo?.pais || 'seu país'}. Tente incluir destinos nacionais ou ajuste datas/orçamento.`;
            } else {
                mensagemErro = 'Nenhum voo encontrado. Tente outra origem ou datas.';
            }
            
            return res.status(404).json({
                error: 'Nenhum destino encontrado',
                message: mensagemErro,
                _debug: {
                    totalBuscas: buscasConfig.length,
                    totalBruto,
                    filtradosDomestico,
                    filtradosInternacional,
                    escopo: escopoLabel,
                    geoResolvido: !!geo,
                    paisOrigem: paisOrigem || '(vazio)'
                }
            });
        }

        console.log(`✅ ${totalTime}ms | ${buscasConfig.length} buscas → ${consolidated.length} destinos únicos | Escopo: ${escopoLabel}`);
        console.log(`${'='.repeat(60)}\n`);

        // ─── MONTAR RESPOSTA ───
        const sourcesInfo = {};
        results.forEach((r, i) => {
            const label = buscasConfig[i]?.label || `busca_${i}`;
            sourcesInfo[label] = r.destinations?.length || 0;
        });

        return res.status(200).json({
            success: true,
            origem: origemCode,
            origemGeo: geo ? { pais: geo.pais, codigo_pais: geo.codigo_pais, continente: geo.continente } : null,
            dataIda: dataIda || null,
            dataVolta: dataVolta || null,
            moeda: currencyCode,
            total: consolidated.length,
            destinations: consolidated,
            _meta: {
                totalTime,
                currency: currencyCode,
                origemTipo: isKgmid ? 'kgmid' : isMultiIata ? 'multi_iata' : 'iata',
                escopoDestino: escopoLabel.toLowerCase(),
                preferencias: prefArray,
                // O filtro temático que o provedor aplicou. Ele não escolhe
                // só QUAIS destinos voltam: a miniatura de cada destino volta
                // ilustrada por ele. O card precisa saber disso para dizer sob
                // que filtro a foto foi escolhida — relax e urbano não filtram
                // mais, mas aventura e cultura continuam temáticas.
                interests,
                totalBuscas: buscasConfig.length,
                totalBruto,
                filtradosDomestico: apenasInternacional ? filtradosDomestico : 0,
                filtradosInternacional: apenasNacional ? filtradosInternacional : 0,
                descartadosPorIdentidade,
                sources: sourcesInfo,
                buscasDetalhadas: results.map((r, i) => ({
                    ordem: i + 1,
                    label: buscasConfig[i]?.label || `busca_${i}`,
                    resultados: r?.destinations?.length || 0,
                    tempo: r?.elapsed || 0,
                    erro: r?.error || null
                }))
            }
        });

    } catch (error) {
        console.error('❌ Erro:', error);
        return res.status(500).json({ error: 'Erro ao buscar destinos', message: error.message });
    }
}
