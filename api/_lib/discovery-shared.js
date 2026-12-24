// api/_lib/discovery-shared.js - BENETRIP DISCOVERY SHARED v1.7
// v1.7: o scroll de cidades mostra todas as cidades com página, da mais para a
//       menos populosa (`populacao` em brazilian-airports.json, IBGE), com a
//       cidade atual na frente: chipsDeCidade() no lugar de CHIPS_PADRAO.
// v1.6: combinarDestinos aceita `prioridade` (menor vence antes do preço):
//       nas escapadas, voo que cabe na janela ganha de um mais barato que não cabe.
//       rotuloAeroportos() e renderSeletorAeroportosHtml() vêm da
//       destinos-baratos-page para servir também à /escapadas.
// v1.5: seletor de aeroportos (grupoDaCidade, aeroportosMarcados,
//       combinarDestinos): São Paulo (GRU, CGH, VCP), Rio (GIG, SDU) e
//       Campinas (VCP + GRU, CGH); cada destino combinado leva `origem` e
//       `saida` (aeroporto de onde sai o preço). Quedas e Escolha da Tripinha
//       levam data-origem quando o destino tem origem própria.
// v1.4: carregarAeroportosExtras() para a busca de cidade das páginas.
// v1.3: Campinas (VCP) entra nos chips rápidos; carregarOrigensDoCron() devolve
//       a lista que os crons pesquisam: cidades com página + aeroportos extras
//       (Congonhas e Santos Dumont), que não viram página própria.
// v1.2: card com dois links secundários abaixo do clique principal (que segue
//       indo ao Google Flights): "Montar roteiro" (/roteiro-viagem com destino
//       e datas na URL) e "Ver semana mais barata" (/voos-baratos com a rota na
//       URL e buscar=0, que só preenche o formulário, sem disparar busca).
// v1.1: estilos corrigidos na leitura (destination-styles.js); percentual com
//       vírgula; quadro "Maior queda" vira praia/internacional mais barato
//       quando repete o destino do "Menor preço"; Tripinha em medalhão e
//       "Escolha da Tripinha" sem emoji.
// Módulo compartilhado entre api/discovery.js (JSON) e api/destinos-baratos-page.js (SSR).
// Fonte única de: lista de cidades automáticas, slug<->cidade, fetch de snapshot
// no Supabase (leitura pública via RLS, usa a anon key) e helpers de formatação/HTML.
//
// A escrita de snapshots continua isolada em api/cron/update-discovery.js,
// que usa SUPABASE_SERVICE_ROLE_KEY (nunca exposta aqui).

import { readFileSync } from 'fs';
import { join } from 'path';
import { aplicarEstilosConhecidos } from './destination-styles.js';

export const TIPO_PADRAO = 'destinos-baratos';

// Cidade padrão quando nenhum slug é informado (mantém o comportamento atual da página)
export const CIDADE_PADRAO_CODIGO = 'GRU';

let _cidadesCache = null;

// ============================================================
// SLUGS E LISTA DE CIDADES
// ============================================================
export function slugify(nome) {
    return String(nome || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-+|-+$)/g, '');
}

function lerArquivoCidades() {
    const filePath = join(process.cwd(), 'api', 'data', 'brazilian-airports.json');
    return JSON.parse(readFileSync(filePath, 'utf-8'));
}

// Cidades com página própria (/destinos-baratos/<slug> e /escapadas/<slug>)
export function carregarCidades() {
    if (_cidadesCache) return _cidadesCache;
    const data = lerArquivoCidades();
    _cidadesCache = (data.cidades || []).map((c) => ({ ...c, slug: slugify(c.nome) }));
    return _cidadesCache;
}

// Scroll de cidades no topo de /destinos-baratos e /escapadas: a cidade da
// página primeiro (fica à vista sem rolar), depois todas as outras por população.
export function chipsDeCidade(cidadeAtual, cidades) {
    const outras = cidades
        .filter((c) => c.codigo !== cidadeAtual.codigo)
        .sort((a, b) => b.populacao - a.populacao);
    return [cidadeAtual, ...outras];
}

// O que os crons pesquisam todo dia: as cidades com página e os aeroportos
// extras (CGH, SDU), que entram na página da cidade do aeroporto principal.
// Os extras vão no fim da lista, então caem no último lote de cada cron.
export function carregarAeroportosExtras() {
    return lerArquivoCidades().aeroportos_extras || [];
}

export function carregarOrigensDoCron() {
    const data = lerArquivoCidades();
    return [...(data.cidades || []), ...(data.aeroportos_extras || [])];
}

// ============================================================
// GRUPO DE AEROPORTOS DA PÁGINA (seletor "Aeroportos de saída")
// ============================================================
// Nome curto de cada aeroporto pesquisado pelo cron (Guarulhos, Congonhas...)
export function nomesDosAeroportos() {
    const nomes = {};
    for (const c of carregarCidades()) nomes[c.codigo] = c.aeroporto || c.nome;
    for (const a of carregarAeroportosExtras()) nomes[a.codigo] = a.aeroporto || a.nome;
    return nomes;
}

// Cidade com mais de um aeroporto no seletor -> { aeroportos, marcadosPadrao }
export function grupoDaCidade(cidade) {
    if (!cidade || !Array.isArray(cidade.aeroportos) || cidade.aeroportos.length < 2) return null;
    const nomes = nomesDosAeroportos();
    const codigos = cidade.aeroportos;
    const padrao = Array.isArray(cidade.aeroportos_marcados) && cidade.aeroportos_marcados.length > 0
        ? cidade.aeroportos_marcados.filter((c) => codigos.includes(c))
        : codigos;
    return {
        aeroportos: codigos.map((codigo) => ({ codigo, nome: nomes[codigo] || codigo })),
        marcadosPadrao: padrao,
    };
}

// "?aeroportos=cgh,gru" -> ['GRU', 'CGH'] na ordem do grupo, só entre os que
// têm dados. Pedido vazio ou inválido cai no padrão da cidade; padrão sem
// dados cai no primeiro aeroporto disponível.
export function aeroportosMarcados(param, grupo, disponiveis) {
    const temDados = new Set(disponiveis || []);
    const ordem = grupo.aeroportos.map((a) => a.codigo).filter((c) => temDados.has(c));
    const pedidos = String(param || '').toUpperCase().split(',').map((c) => c.trim()).filter(Boolean);
    let marcados = ordem.filter((c) => pedidos.includes(c));
    if (marcados.length === 0) marcados = ordem.filter((c) => grupo.marcadosPadrao.includes(c));
    if (marcados.length === 0) marcados = ordem.slice(0, 1);
    return marcados;
}

export const MAX_DESTINOS_COMBINADOS = 50;

// Junta os destinos dos aeroportos marcados: cada lugar fica com o preço mais
// barato entre eles e guarda de onde sai (origem/saida). A variação de preço
// é a do snapshot desse aeroporto. Espelha combinarDestinos de
// public/assets/js/benetrip-origens.js. `prioridade(d)` desempata antes do
// preço (menor vence); sem ela, só o preço conta.
export function combinarDestinos(porAeroporto, marcados, nomes = {}, limite = MAX_DESTINOS_COMBINADOS, prioridade = null) {
    const preco = (d) => (Number(d.preco) > 0 ? Number(d.preco) : Infinity);
    const prio = typeof prioridade === 'function' ? prioridade : () => 0;
    const compara = (a, b) => (prio(a) - prio(b)) || (preco(a) - preco(b));
    const melhor = new Map();
    for (const codigo of marcados || []) {
        for (const d of porAeroporto?.[codigo] || []) {
            const chave = chaveDestino(d);
            const atual = melhor.get(chave);
            if (!atual || compara(d, atual) < 0) {
                melhor.set(chave, { ...d, origem: codigo, saida: nomes[codigo] || codigo });
            }
        }
    }
    return [...melhor.values()]
        .sort(compara)
        .slice(0, limite)
        .map((d, i) => ({ ...d, posicao: i + 1 }));
}

// "Guarulhos, Congonhas e Viracopos"
export function rotuloAeroportos(codigos, nomes) {
    const lista = codigos.map((c) => nomes[c] || c);
    return lista.length <= 1 ? (lista[0] || '') : `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`;
}

// Chips "Aeroportos de saída": só aparece com dois ou mais aeroportos com dados
export function renderSeletorAeroportosHtml(grupoInfo) {
    const opcoes = grupoInfo.aeroportos.filter((a) => a.disponivel);
    if (opcoes.length < 2) return '';
    const chips = opcoes.map((a) => {
        const marcado = grupoInfo.marcados.includes(a.codigo);
        return `<button type="button" class="aeroporto-chip${marcado ? ' active' : ''}" data-aeroporto="${escapeHtml(a.codigo)}" aria-pressed="${marcado}">${escapeHtml(a.nome)} <span class="aeroporto-chip-codigo">${escapeHtml(a.codigo)}</span></button>`;
    }).join('\n            ');
    return `
    <div class="aeroportos-selector" id="aeroportos-selector" role="group" aria-label="Aeroportos de saída">
        <span class="aeroportos-label">Aeroportos de saída</span>
        <div class="aeroportos-chips">
            ${chips}
        </div>
    </div>`;
}

export function encontrarCidadePorSlug(slug) {
    const cidades = carregarCidades();
    return cidades.find((c) => c.slug === slug) || null;
}

export function encontrarCidadePorCodigo(codigo) {
    const cidades = carregarCidades();
    return cidades.find((c) => c.codigo === codigo) || null;
}

// ============================================================
// SUPABASE (leitura pública via RLS - anon key)
// ============================================================
export async function fetchSnapshot(origem, tipo = TIPO_PADRAO, data = null) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase não configurado (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)');
    }

    let url = `${supabaseUrl}/rest/v1/discovery_snapshots?origem=eq.${encodeURIComponent(origem)}&tipo=eq.${encodeURIComponent(tipo)}&select=*&order=data.desc&limit=1`;
    if (data) {
        url = `${supabaseUrl}/rest/v1/discovery_snapshots?origem=eq.${encodeURIComponent(origem)}&tipo=eq.${encodeURIComponent(tipo)}&data=eq.${encodeURIComponent(data)}&select=*&limit=1`;
    }

    const response = await fetch(url, {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(`Supabase respondeu ${response.status} ao buscar snapshot de ${origem}: ${errorText.slice(0, 300)}`);
    }

    const rows = await response.json();
    return rows.length > 0 ? comEstilosCorrigidos(rows[0]) : null;
}

// Reaplica o mapa de estilos (api/_lib/destination-styles.js) em um snapshot
// lido do banco: snapshots gravados antes do mapa saem com a categoria certa
// sem nenhuma busca nova.
export function comEstilosCorrigidos(row) {
    if (!row || !Array.isArray(row.destinos)) return row;
    return { ...row, destinos: aplicarEstilosConhecidos(row.destinos) };
}

// Busca os N snapshots mais recentes de uma origem (hoje + histórico) em uma query só.
export async function fetchSnapshots(origem, tipo = TIPO_PADRAO, limit = 8) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase não configurado (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)');
    }

    const url = `${supabaseUrl}/rest/v1/discovery_snapshots?origem=eq.${encodeURIComponent(origem)}&tipo=eq.${encodeURIComponent(tipo)}&select=*&order=data.desc&limit=${limit}`;
    const response = await fetch(url, {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
    });

    if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        throw new Error(`Supabase respondeu ${response.status} ao buscar snapshots de ${origem}: ${errorText.slice(0, 300)}`);
    }

    const rows = await response.json();
    return rows.map(comEstilosCorrigidos);
}

function chaveDestino(d) {
    return `${(d.nome || '').toLowerCase()}_${(d.pais || '').toLowerCase()}`;
}

export function calcularVariacoes(destinosHoje, destinosOntem) {
    if (!destinosOntem || destinosOntem.length === 0) {
        return destinosHoje.map((d) => ({ ...d, variacao: null }));
    }
    return calcularVariacoesHistorico(destinosHoje, [{ destinos: destinosOntem }]);
}

// Variação do preço de hoje vs. a MÉDIA dos snapshots anteriores (até 7 dias).
// Comparar com a média da semana é mais estável do que comparar só com ontem:
// não zera quando o lote de ontem falhou e não dispara com flutuação de 1 dia.
// Variações menores que 1% são tratadas como estáveis.
export function calcularVariacoesHistorico(destinosHoje, snapshotsAnteriores) {
    const anteriores = (snapshotsAnteriores || []).filter((s) => Array.isArray(s?.destinos) && s.destinos.length > 0);
    if (anteriores.length === 0) {
        return destinosHoje.map((d) => ({ ...d, variacao: null }));
    }

    const precosHistoricos = new Map();
    for (const snap of anteriores) {
        for (const d of snap.destinos) {
            if (!d.preco) continue;
            const key = chaveDestino(d);
            if (!precosHistoricos.has(key)) precosHistoricos.set(key, []);
            precosHistoricos.get(key).push(d.preco);
        }
    }

    return destinosHoje.map((d) => {
        const historico = precosHistoricos.get(chaveDestino(d));
        if (!historico || historico.length === 0 || !d.preco) {
            return { ...d, variacao: null };
        }

        const media = historico.reduce((a, b) => a + b, 0) / historico.length;
        const diff = Math.round(d.preco - media);
        const percentual = parseFloat(((diff / media) * 100).toFixed(1));
        const estavel = Math.abs(percentual) < 1;

        return {
            ...d,
            variacao: {
                preco_anterior: Math.round(media),
                diferenca: diff,
                percentual,
                direcao: estavel ? 'estavel' : diff > 0 ? 'subiu' : 'desceu',
                referencia: historico.length === 1 ? 'ontem' : 'media',
                dias: historico.length,
            },
        };
    });
}

// Busca o snapshot mais recente de uma origem, já com variação vs. média dos
// últimos 7 dias calculada (uma única query traz hoje + histórico).
// Retorna null se não houver snapshot (cidade ainda sem dados, não é erro).
// Lança exceção se a consulta ao Supabase falhar (sem fallback silencioso).
export async function fetchSnapshotComVariacao(origem, tipo = TIPO_PADRAO) {
    const rows = await fetchSnapshots(origem, tipo, 8);
    if (!rows || rows.length === 0) return null;

    const snapshot = rows[0];
    const anteriores = rows.slice(1);
    const destinos = calcularVariacoesHistorico(snapshot.destinos || [], anteriores);
    return { ...snapshot, destinos };
}

// ============================================================
// FORMATAÇÃO / ESCAPE
// ============================================================
// Percentual em pt-BR, sem sinal: 37.7 -> "37,7"
export function fmtPct(valor) {
    return Math.abs(Number(valor) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

export function fmt(valor) {
    if (!valor) return '0';
    return Number(valor).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// "2026-09-12" -> "12 set" (parse manual para não depender de timezone)
export function fmtDataCurta(iso) {
    if (!iso || typeof iso !== 'string') return '';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d || m < 1 || m > 12) return '';
    return `${d} ${MESES_CURTOS[m - 1]}`;
}

export function fmtPeriodo(dataIda, dataVolta) {
    const ida = fmtDataCurta(dataIda);
    if (!ida) return '';
    const volta = fmtDataCurta(dataVolta);
    return volta ? `${ida} → ${volta}` : ida;
}

// Rótulo da base de comparação da variação (ontem ou média da semana)
export function labelVariacao(v) {
    return v?.referencia === 'ontem' ? 'vs ontem' : 'vs média da semana';
}

// Queda a partir deste percentual ganha destaque visual no card
export const QUEDA_DESTAQUE_PCT = 5;
// Queda mínima para entrar na seção "Maiores quedas"
export const QUEDA_SECAO_PCT = 3;

export function maioresQuedas(destinos, limite = 5) {
    return (destinos || [])
        .filter((d) => d.variacao?.direcao === 'desceu' && Math.abs(d.variacao.percentual) >= QUEDA_SECAO_PCT)
        .sort((a, b) => a.variacao.percentual - b.variacao.percentual)
        .slice(0, limite);
}

const ESTILO_LABEL = {
    romantico: 'Casal', familia: 'Família', aventura: 'Aventura',
    praia: 'Praia', natureza: 'Natureza', cidade: 'Cidade',
    nacional: 'Nacional', internacional: 'Internacional',
};

export function capitalizeEstilo(str) {
    if (!str) return '';
    return ESTILO_LABEL[str] || str.charAt(0).toUpperCase() + str.slice(1);
}

export function escapeHtml(text) {
    return String(text ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Badge "Atualizado hoje" / "Atualizado ontem" / "Há N dias"
export function badgeAtualizacao(dataSnapshot) {
    if (!dataSnapshot) return 'Dados automáticos';
    const dataObj = new Date(dataSnapshot + 'T12:00:00');
    const hoje = new Date();
    hoje.setHours(12, 0, 0, 0);
    const diffDias = Math.round((hoje - dataObj) / (1000 * 60 * 60 * 24));
    if (diffDias === 0) return 'Atualizado hoje';
    if (diffDias === 1) return 'Atualizado ontem';
    return `Há ${diffDias} dias`;
}

// ============================================================
// GOOGLE FLIGHTS URL (server-side)
// Mesmo encoding tfs/tfu (protobuf em base64url) já usado no client em
// descobrir-destinos.js e comparar-voos.js: abre direto nos resultados
// de ida e volta com as datas preenchidas.
// ============================================================
function protoVarint(value) {
    const bytes = [];
    let v = value >>> 0;
    while (v > 0x7f) { bytes.push((v & 0x7f) | 0x80); v >>>= 7; }
    bytes.push(v & 0x7f);
    return bytes;
}
function protoVarintField(fieldNumber, value) {
    return [...protoVarint((fieldNumber << 3) | 0), ...protoVarint(value)];
}
function protoStringField(fieldNumber, str) {
    const encoded = Array.from(Buffer.from(str, 'utf-8'));
    return [...protoVarint((fieldNumber << 3) | 2), ...protoVarint(encoded.length), ...encoded];
}
function protoMessageField(fieldNumber, messageBytes) {
    return [...protoVarint((fieldNumber << 3) | 2), ...protoVarint(messageBytes.length), ...messageBytes];
}
function toBase64Url(bytes) {
    return Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function buildAirport(iataCode) {
    return [...protoVarintField(1, 1), ...protoStringField(2, iataCode)];
}
function buildFlightLeg(date, originIata, destIata) {
    return [
        ...protoStringField(2, date),
        ...protoMessageField(13, buildAirport(originIata)),
        ...protoMessageField(14, buildAirport(destIata)),
    ];
}

export function buildGoogleFlightsUrl(originIata, destIata, departDate, returnDate) {
    const tfs = toBase64Url([
        ...protoVarintField(1, 28),
        ...protoVarintField(2, 2),
        ...protoMessageField(3, buildFlightLeg(departDate, originIata, destIata)),
        ...protoMessageField(3, buildFlightLeg(returnDate, destIata, originIata)),
        ...protoVarintField(14, 1),
    ]);
    const tfu = toBase64Url(protoMessageField(2, [
        ...protoVarintField(1, 1),
        ...protoVarintField(2, 0),
        ...protoVarintField(3, 0),
    ]));
    const params = new URLSearchParams();
    params.set('tfs', tfs);
    params.set('tfu', tfu);
    params.set('curr', 'BRL');
    params.set('hl', 'pt-BR');
    params.set('gl', 'br');
    return `https://www.google.com/travel/flights/search?${params.toString()}`;
}

// ============================================================
// RENDER HTML (server-side, espelha discovery-page.js no client)
// ============================================================
export function renderVariacaoStatHtml(v) {
    if (!v) return '';
    if (v.direcao === 'desceu') return `<div class="stat-variation down">&darr; ${fmtPct(v.percentual)}% ${labelVariacao(v)}</div>`;
    if (v.direcao === 'subiu') return `<div class="stat-variation up">&uarr; ${fmtPct(v.percentual)}% ${labelVariacao(v)}</div>`;
    return `<div class="stat-variation stable">&rarr; Estável</div>`;
}

export function renderVariacaoInlineHtml(v) {
    if (!v) return '';
    if (v.direcao === 'desceu') return `<span class="dest-price-variation down">&darr; R$ ${fmt(Math.abs(v.diferenca))} ${labelVariacao(v)}</span>`;
    if (v.direcao === 'subiu') return `<span class="dest-price-variation up">&uarr; R$ ${fmt(Math.abs(v.diferenca))} ${labelVariacao(v)}</span>`;
    return '';
}

// Linha "📅 12 set → 19 set" com as datas reais consultadas para o preço do card
export function renderDatasCardHtml(d) {
    const periodo = fmtPeriodo(d.data_ida, d.data_volta);
    if (!periodo) return '';
    return `<div class="dest-dates" title="Preço encontrado para essas datas, outras datas podem variar">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        <span>${escapeHtml(periodo).replace('→', '&rarr;')}</span>
                    </div>`;
}

// ============================================================
// NOME DO DESTINO
//
// O fornecedor às vezes devolve o nome com acentuação errada ("Belêm" em vez
// de "Belém"). Em vez de manter uma tabela de correções, comparamos com a
// lista de cidades que o projeto JÁ usa como origens: quando o código IATA
// bate e os nomes só diferem nos acentos, vale a grafia canônica.
//
// Destino sem correspondência (a maior parte do mundo) passa intacto — nada
// aqui limita a Benetrip a um catálogo.
// ============================================================
function semAcento(texto) {
    return String(texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

export function normalizarNomeDestino(nome, aeroporto) {
    const bruto = String(nome || '').trim();
    const code = String(aeroporto || '').toUpperCase();
    if (!bruto || !/^[A-Z]{3}$/.test(code)) return bruto;

    let cidade = null;
    try {
        cidade = encontrarCidadePorCodigo(code);
    } catch {
        return bruto;
    }
    if (!cidade) return bruto;

    // Só corrige quando é a MESMA palavra, escrita com acento diferente
    return semAcento(cidade.nome) === semAcento(bruto) ? cidade.nome : bruto;
}

// ============================================================
// DESTINO x AEROPORTO (componente compartilhado)
//
// "Direto" qualifica o voo ATÉ O AEROPORTO, nunca a chegada ao destino
// turístico. Hermanus não tem aeroporto: o voo é direto até CPT e o resto é
// deslocamento terrestre. São Luís e Lençóis Maranhenses compartilham SLZ e,
// portanto, a mesma tarifa.
//
// Sem dado de rota confiável NÃO inventamos tempo nem distância: dizemos
// apenas que existe um deslocamento adicional, fora do preço.
// ============================================================
export function textoTrechoAereo({ aeroporto, paradas = 0 }) {
    const iata = String(aeroporto || '').toUpperCase();
    if (!iata) return paradas === 0 ? 'Voo direto' : paradas === 1 ? '1 parada' : `${paradas} paradas`;
    if (paradas === 0) return `Voo direto até ${iata}`;
    if (paradas === 1) return `Voo com 1 parada até ${iata}`;
    return `Voo com ${paradas} paradas até ${iata}`;
}

// Texto do deslocamento conforme a QUALIDADE do dado disponível:
//   'rota'       -> provedor de rotas devolveu distância e tempo
//   'linha_reta' -> só geocodificação: distância em linha reta, sem tempo
//   'proximo'    -> aeroporto praticamente no destino, nada a avisar
// Sem dado nenhum: string vazia (a interface diz só que existe deslocamento).
export function descreverDeslocamento(deslocamento, destino) {
    if (!deslocamento) return '';
    const lugar = destino || 'o destino';

    if (deslocamento.tipo === 'proximo') return '';

    if (deslocamento.tipo === 'rota' && deslocamento.duracaoMin > 0) {
        const h = Math.floor(deslocamento.duracaoMin / 60);
        const m = Math.round(deslocamento.duracaoMin % 60);
        const tempo = h > 0 ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`;
        const dist = deslocamento.distanciaKm > 0 ? `${Math.round(deslocamento.distanciaKm)} km, ` : '';
        return `Do aeroporto até ${lugar}: ${dist}cerca de ${tempo} de carro. Esse trajeto não está incluído no preço.`;
    }

    if (deslocamento.distanciaKm > 0) {
        // Sem provedor de rotas não afirmamos tempo de viagem: só a distância
        // que o geocodificador devolveu, dita pelo que ela é.
        return `${lugar} fica a cerca de ${Math.round(deslocamento.distanciaKm)} km em linha reta do aeroporto. O tempo de deslocamento não foi calculado e não está incluído no preço.`;
    }

    return '';
}

export function renderAeroportoDisclosureHtml({
    destino, aeroporto, paradas = 0, lugaresNoMesmoAeroporto = 0, deslocamento = null,
}) {
    const iata = String(aeroporto || '').toUpperCase();
    if (!iata) return '';

    const partes = [`<span class="ad-trecho">${escapeHtml(textoTrechoAereo({ aeroporto: iata, paradas }))}</span>`];

    if (lugaresNoMesmoAeroporto > 1) {
        const outros = lugaresNoMesmoAeroporto - 1;
        const quantos = outros === 1 ? 'outro lugar servido' : `outros ${outros} lugares servidos`;
        partes.push(`<span class="ad-compartilhado">Mesma tarifa vale para ${quantos} por ${escapeHtml(iata)}.</span>`);
    }

    const textoDeslocamento = descreverDeslocamento(deslocamento, destino);
    if (textoDeslocamento) {
        const fonte = deslocamento?.fonte ? ` <span class="ad-fonte">Fonte: ${escapeHtml(deslocamento.fonte)}</span>` : '';
        partes.push(`<span class="ad-deslocamento">${escapeHtml(textoDeslocamento)}${fonte}</span>`);
    } else if (lugaresNoMesmoAeroporto > 1) {
        partes.push('<span class="ad-deslocamento">Pode haver trecho terrestre do aeroporto até o destino, fora do preço.</span>');
    }

    return `<div class="airport-disclosure dest-via-aeroporto" data-aeroporto="${escapeHtml(iata)}">${partes.join('')}</div>`;
}

// ============================================================
// LINKS SECUNDÁRIOS DO CARD (fase 3: ferramentas ligadas entre si)
// Só preenchem formulário existente; nenhum dispara busca sozinho.
// Espelhados em public/assets/js/discovery-page.js e escapadas-page.js.
// ============================================================
const ISO_DATA = /^\d{4}-\d{2}-\d{2}$/;

function noitesEntre(ida, volta) {
    if (!ISO_DATA.test(ida || '') || !ISO_DATA.test(volta || '')) return null;
    const n = Math.round((Date.parse(`${volta}T12:00:00Z`) - Date.parse(`${ida}T12:00:00Z`)) / 86400000);
    return n > 0 ? n : null;
}

export function hrefMontarRoteiro(d) {
    const params = new URLSearchParams({ destino: normalizarNomeDestino(d.nome, d.aeroporto) });
    if (d.pais) params.set('pais', d.pais);
    if (noitesEntre(d.data_ida, d.data_volta)) {
        params.set('data_ida', d.data_ida);
        params.set('data_volta', d.data_volta);
    }
    return `/roteiro-viagem?${params.toString()}`;
}

// Voos Baratos aceita de 3 a 30 dias. A duração sai das datas do preço do
// card; sem datas, da duração ideal do snapshot; fora da faixa, o mais perto.
export function hrefSemanaMaisBarata(d, origemCodigo) {
    const params = new URLSearchParams({
        origem: String(origemCodigo || '').toUpperCase(),
        destino: String(d.aeroporto || '').toUpperCase(),
        nome: normalizarNomeDestino(d.nome, d.aeroporto),
    });
    const dias = noitesEntre(d.data_ida, d.data_volta) || Number(d.duracao_ideal?.ideal) || null;
    if (dias) params.set('duracao', String(Math.min(30, Math.max(3, dias))));
    if (ISO_DATA.test(d.data_ida || '')) params.set('data_ida', d.data_ida);
    params.set('buscar', '0');
    return `/voos-baratos?${params.toString()}`;
}

export function renderAcoesCardHtml(d, origemCodigo) {
    const temRota = /^[A-Za-z]{3}$/.test(String(d.aeroporto || '')) && /^[A-Za-z]{3}$/.test(String(origemCodigo || ''));
    const nome = escapeHtml(normalizarNomeDestino(d.nome, d.aeroporto));
    return `<div class="dest-acoes">
                <a class="dest-acao" href="${escapeHtml(hrefMontarRoteiro(d))}" aria-label="Montar roteiro em ${nome}">Montar roteiro</a>
                ${temRota ? `<a class="dest-acao" href="${escapeHtml(hrefSemanaMaisBarata(d, origemCodigo))}" aria-label="Ver semana mais barata para ${nome}">Ver semana mais barata</a>` : ''}
            </div>`;
}

// opts.escapada: card de /escapadas — preço é de ida e volta em datas fixas
// e a duração é em noites (min === max).
// opts.href: card vira um <a target="_blank"> (link real, imune a bloqueio
// de popup) em vez de <article> clicável via JS.
// opts.origem: código da origem; com ele o card ganha a barra de links
// secundários e vai dentro de <article class="dest-item"> (link não pode
// ficar dentro de link).
// Proteção contra .map(renderCardHtml), que passa o índice como 2º argumento.
export function renderCardHtml(d, opts) {
    const { escapada = false, href = null, compartilhamAeroporto = 0, origem = null } = (opts && typeof opts === 'object') ? opts : {};
    const imgSrc = d.imagem ? escapeHtml(d.imagem) : 'assets/images/tripinha/avatar-pensando.png';
    // Grafia canônica quando o fornecedor devolve o nome com acento errado
    const nomeCanonico = normalizarNomeDestino(d.nome, d.aeroporto);
    const nome = escapeHtml(nomeCanonico);
    const pais = escapeHtml(d.pais);
    const aeroporto = escapeHtml(d.aeroporto);
    const estilosTags = (d.estilos || [])
        .map((e) => `<span class="dest-tag">${escapeHtml(capitalizeEstilo(e))}</span>`)
        .join('');
    const variacaoHtml = renderVariacaoInlineHtml(d.variacao);
    const datasHtml = renderDatasCardHtml(d);
    const labelPreco = escapada ? 'Ida e volta' : 'A partir de';
    const noites = d.duracao_ideal?.min ?? 0;
    const duracaoTexto = !d.duracao_ideal ? ''
        : escapada
            ? `<strong>${noites}</strong> noite${noites !== 1 ? 's' : ''}`
            : `<strong>${d.duracao_ideal.min}-${d.duracao_ideal.max}</strong> dias`;
    const duracaoIdeal = d.duracao_ideal?.ideal ?? '';
    const quedaDestaque = d.variacao?.direcao === 'desceu' && Math.abs(d.variacao.percentual) >= QUEDA_DESTAQUE_PCT
        ? `<span class="dest-badge-drop">&darr; ${fmtPct(d.variacao.percentual)}%</span>`
        : '';

    // O voo pousa no AEROPORTO, não no atrativo: destino desejado, aeroporto
    // pesquisado, trecho aéreo e deslocamento posterior são coisas diferentes.
    const viaAeroporto = renderAeroportoDisclosureHtml({
        destino: d.nome,
        aeroporto,
        paradas: d.paradas || 0,
        lugaresNoMesmoAeroporto: compartilhamAeroporto,
        deslocamento: d.deslocamento || null,
    });

    const tagAbre = href
        ? `<a class="dest-card" href="${escapeHtml(href)}" target="_blank" rel="noopener nofollow"`
        : '<article class="dest-card"';
    const tagFecha = href ? '</a>' : '</article>';

    const card = `
        ${tagAbre}${d.origem ? ` data-origem="${escapeHtml(d.origem)}"` : ''} data-aeroporto="${aeroporto}" data-nome="${nome}" data-duracao="${duracaoIdeal}" data-ida="${escapeHtml(d.data_ida || '')}" data-volta="${escapeHtml(d.data_volta || '')}">
            <div class="dest-card-inner">
                <div class="dest-image-wrapper">
                    <img class="dest-image" src="${imgSrc}" alt="${nome}" loading="lazy"
                         onerror="this.src='assets/images/tripinha/avatar-pensando.png'">
                    <span class="dest-rank">${d.posicao}</span>
                    ${quedaDestaque}
                    ${d.internacional ? '<span class="dest-badge-international">Internacional</span>' : ''}
                    ${escapada ? `<button class="dest-share-btn" data-share-nome="${nome}" title="Compartilhar ${nome}" aria-label="Compartilhar ${nome}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                    </button>` : ''}
                </div>
                <div class="dest-info">
                    <div class="dest-header">
                        <h3 class="dest-name">${nome}</h3>
                        <p class="dest-country">${pais}</p>
                    </div>
                    ${d.saida ? `<p class="dest-saida">Sai de ${escapeHtml(d.saida)} (${escapeHtml(d.origem)})</p>` : ''}
                    ${viaAeroporto}
                    <div class="dest-tags">${estilosTags}</div>
                    ${datasHtml}
                    <div class="dest-footer">
                        <div class="dest-price-block">
                            <span class="dest-price-label">${labelPreco}</span>
                            <span class="dest-price">R$ ${fmt(d.preco)}</span>
                            ${variacaoHtml}
                        </div>
                        <div class="dest-duration">${duracaoTexto}</div>
                    </div>
                </div>
            </div>
        ${tagFecha}`;

    if (!origem) return card;
    return `
        <article class="dest-item">${card}
            ${renderAcoesCardHtml(d, origem)}
        </article>`;
}

// Lugares e aeroportos são contagens diferentes: vários destinos turísticos
// podem ser servidos pelo mesmo aeroporto (e pela mesma tarifa).
export function contarLugaresEAeroportos(destinos) {
    const lista = destinos || [];
    const aeroportos = new Set(
        lista.map((d) => (d.aeroporto || '').toUpperCase()).filter(Boolean)
    );
    return { lugares: lista.length, aeroportos: aeroportos.size };
}

// Quantos lugares da lista usam cada aeroporto
export function lugaresPorAeroporto(destinos) {
    const mapa = new Map();
    for (const d of destinos || []) {
        const code = (d.aeroporto || '').toUpperCase();
        if (!code) continue;
        mapa.set(code, (mapa.get(code) || 0) + 1);
    }
    return mapa;
}

export function renderStatsBarHtml(destinos) {
    if (!destinos || destinos.length === 0) return '';
    const maisBarato = destinos[0];
    const precos = destinos.filter((d) => d.preco > 0).map((d) => d.preco);
    const media = precos.length > 0 ? Math.round(precos.reduce((a, b) => a + b, 0) / precos.length) : 0;
    const nacionais = destinos.filter((d) => !d.internacional).length;
    const internacionais = destinos.filter((d) => d.internacional).length;
    const maiorQueda = maioresQuedas(destinos, 1)[0];
    const contagem = contarLugaresEAeroportos(destinos);
    const quedaRepeteMaisBarato = maiorQueda && mesmoDestino(maiorQueda, maisBarato);
    const alternativo = quedaRepeteMaisBarato ? destaqueAlternativo(destinos, maisBarato) : null;

    const maiorQuedaHtml = quedaRepeteMaisBarato
        ? renderDestaqueAlternativoHtml(alternativo)
        : maiorQueda ? `
        <div class="stat-card stat-card-drop">
            <div class="stat-label">Maior queda</div>
            <div class="stat-value stat-value-drop">&darr; ${fmtPct(maiorQueda.variacao.percentual)}%</div>
            <div class="stat-detail">${escapeHtml(normalizarNomeDestino(maiorQueda.nome, maiorQueda.aeroporto))} &middot; agora R$ ${fmt(maiorQueda.preco)}, ante média de R$ ${fmt(maiorQueda.variacao.preco_anterior)}</div>
        </div>` : '';

    // "Menor preço" só faz sentido com o universo de comparação explícito:
    // é o menor ENTRE OS DESTINOS DESTA PÁGINA, não o menor do mercado.
    return `
        <div class="stat-card">
            <div class="stat-label">Menor preço desta lista</div>
            <div class="stat-value">R$ ${fmt(maisBarato.preco)}</div>
            <div class="stat-detail">${escapeHtml(normalizarNomeDestino(maisBarato.nome, maisBarato.aeroporto))} &middot; entre ${contagem.lugares} lugares pesquisados</div>
            ${renderVariacaoStatHtml(maisBarato.variacao)}
        </div>${maiorQuedaHtml}
        <div class="stat-card">
            <div class="stat-label">Preço médio</div>
            <div class="stat-value">R$ ${fmt(media)}</div>
            <div class="stat-detail">${contagem.lugares} lugares &middot; ${contagem.aeroportos} aeroporto${contagem.aeroportos !== 1 ? 's' : ''}</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Nacionais</div>
            <div class="stat-value">${nacionais}</div>
            <div class="stat-detail">destinos</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">Internacionais</div>
            <div class="stat-value">${internacionais}</div>
            <div class="stat-detail">destinos</div>
        </div>`;
}

// O quadro "Maior queda" repetia a cidade do "Menor preço" (Rio nos dois).
// Quando isso acontece, o segundo quadro mostra a praia mais barata da lista,
// ou, sem praia, o internacional mais barato. Sem nenhum dos dois, o quadro
// não aparece (nada de quadro repetido).
export function mesmoDestino(a, b) {
    if (!a || !b) return false;
    return (a.nome || '').toLowerCase() === (b.nome || '').toLowerCase()
        && (a.pais || '').toLowerCase() === (b.pais || '').toLowerCase();
}

export function destaqueAlternativo(destinos, excluir) {
    const resto = (destinos || [])
        .filter((d) => d.preco > 0 && !mesmoDestino(d, excluir))
        .sort((a, b) => a.preco - b.preco);
    const praia = resto.find((d) => (d.estilos || []).includes('praia'));
    if (praia) return { rotulo: 'Praia mais barata', destino: praia };
    const intl = resto.find((d) => d.internacional);
    if (intl) return { rotulo: 'Internacional mais barato', destino: intl };
    return null;
}

function renderDestaqueAlternativoHtml(alt) {
    if (!alt) return '';
    const d = alt.destino;
    const periodo = fmtPeriodo(d.data_ida, d.data_volta);
    return `
        <div class="stat-card">
            <div class="stat-label">${escapeHtml(alt.rotulo)}</div>
            <div class="stat-value">R$ ${fmt(d.preco)}</div>
            <div class="stat-detail">${escapeHtml(normalizarNomeDestino(d.nome, d.aeroporto))}${periodo ? ` &middot; ${escapeHtml(periodo).replace('→', '&rarr;')}` : ''}</div>
        </div>`;
}

// ============================================================
// SEÇÃO "MAIORES QUEDAS" — destinos que mais baixaram de preço
// ============================================================
export function renderQuedasHtml(destinos) {
    const quedas = maioresQuedas(destinos, 5);
    if (quedas.length === 0) return '';

    const cards = quedas
        .map((d) => {
            const periodo = fmtPeriodo(d.data_ida, d.data_volta);
            return `
            <button class="queda-card"${d.origem ? ` data-origem="${escapeHtml(d.origem)}"` : ''} data-aeroporto="${escapeHtml(d.aeroporto)}" data-nome="${escapeHtml(d.nome)}" data-duracao="${d.duracao_ideal?.ideal ?? ''}" data-ida="${escapeHtml(d.data_ida || '')}" data-volta="${escapeHtml(d.data_volta || '')}">
                <span class="queda-badge">&darr; ${fmtPct(d.variacao.percentual)}%</span>
                <span class="queda-nome">${escapeHtml(d.nome)}</span>
                <span class="queda-precos"><s>R$ ${fmt(d.variacao.preco_anterior)}</s> <strong>R$ ${fmt(d.preco)}</strong></span>
                ${periodo ? `<span class="queda-datas">${escapeHtml(periodo).replace('→', '&rarr;')}</span>` : ''}
            </button>`;
        })
        .join('');

    return `
        <div class="quedas-header">
            <h2 class="quedas-title">Maiores quedas de preço</h2>
            <span class="quedas-sub">Diferença em relação à média observada nos últimos dias nesta página. Não é histórico da rota.</span>
        </div>
        <div class="quedas-row">${cards}</div>`;
}

// ============================================================
// "ESCOLHA DA TRIPINHA" — destaque editorial pré-gerado no cron
// ============================================================
export function renderTripinhaPickHtml(pick, destinos) {
    if (!pick || !pick.nome) return '';
    const dest = (destinos || []).find((d) => (d.nome || '').toLowerCase() === pick.nome.toLowerCase());
    if (!dest) return '';

    const periodo = fmtPeriodo(dest.data_ida, dest.data_volta);
    return `
        <div class="tripinha-pick-card"${dest.origem ? ` data-origem="${escapeHtml(dest.origem)}"` : ''} data-aeroporto="${escapeHtml(dest.aeroporto)}" data-nome="${escapeHtml(dest.nome)}" data-duracao="${dest.duracao_ideal?.ideal ?? ''}" data-ida="${escapeHtml(dest.data_ida || '')}" data-volta="${escapeHtml(dest.data_volta || '')}">
            <img src="/assets/images/tripinha/tripinha-medalhao.webp" alt="Tripinha" class="pick-avatar" onerror="this.style.display='none'">
            <div class="pick-content">
                <span class="pick-label">Escolha da Tripinha</span>
                <span class="pick-destino">${escapeHtml(dest.nome)} &middot; <strong>R$ ${fmt(dest.preco)}</strong>${periodo ? ` <span class="pick-datas">(${escapeHtml(periodo).replace('→', '&rarr;')})</span>` : ''}</span>
                ${pick.motivo ? `<span class="pick-motivo">${escapeHtml(pick.motivo)}</span>` : ''}
            </div>
            <span class="pick-arrow">&rarr;</span>
        </div>`;
}
