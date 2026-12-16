// api/_lib/home-shared.js - BENETRIP HOME SHARED v1.0
// v1.0: regras da nova home (api/home-page.js), todas sobre dados que os crons
//       já gravam em discovery_snapshots. Nada aqui busca voo nem chama LLM.
//       - selecionarFaixa: os cards de "Baratos saindo de {Cidade}"
//       - falaDoBalao: o balão da Tripinha (números do dado bruto)
//       - feriadosDaHome: cards de "Próximos feriados" com o "a partir de" real
//       - credibilidade: "{N} destinos monitorados · atualizado às {hora}"
//       - segundosDeCache: cache do CDN alinhado com a virada do dia

import { fmt, fmtPct, fmtPeriodo, normalizarNomeDestino, QUEDA_DESTAQUE_PCT } from './discovery-shared.js';
import { normalizarNome } from './destination-styles.js';
import { menorPrecoRecomendado } from './escapadas-shared.js';

export const FAIXA_MAX = 10;
export const FAIXA_MIN = 6;
export const FUSO_BR = 'America/Sao_Paulo';

// Cidades grandes que também são destino de passeio. Entram depois do lazer e
// antes das rotas de negócio (regra aprovada na Fase 0).
const CIDADES_TURISTICAS = new Set(['belo horizonte', 'curitiba', 'manaus', 'porto alegre', 'brasilia']);

function nomeExibicao(d) {
    return normalizarNomeDestino(d.nome, d.aeroporto);
}

function chaveCidade(d) {
    return `${normalizarNome(nomeExibicao(d))}|${normalizarNome(d.pais)}`;
}

export function ehLazer(d) {
    const estilos = d.estilos || [];
    return !!d.internacional || estilos.includes('praia') || estilos.includes('natureza');
}

export function ehTuristica(d) {
    return !d.internacional && CIDADES_TURISTICAS.has(normalizarNome(nomeExibicao(d)));
}

function temQueda(d, minimo) {
    return d.variacao?.direcao === 'desceu' && Math.abs(d.variacao.percentual) >= minimo;
}

// Card só entra se tiver o que o card mostra: preço, foto, datas e aeroporto
// (sem datas e aeroporto não há link para o Google Flights).
function exibivel(d) {
    return d && d.preco > 0 && d.imagem && d.data_ida && d.data_volta && /^[A-Z]{3}$/i.test(String(d.aeroporto || ''));
}

// ============================================================
// FAIXA "BARATOS SAINDO DE {CIDADE}"
// 1. Lazer (praia, natureza ou internacional): primeiro quem caiu
//    QUEDA_DESTAQUE_PCT% ou mais, da maior queda para a menor; depois o resto
//    do lazer pelo menor preço.
// 2. Cidades turísticas (CIDADES_TURISTICAS) pelo menor preço, até FAIXA_MAX.
// 3. O restante (rotas de negócio) só completa até FAIXA_MIN.
// A faixa nunca repete cidade (SDU e GIG são o mesmo Rio de Janeiro).
// ============================================================
export function selecionarFaixa(destinos, opts = {}) {
    const { max = FAIXA_MAX, min = FAIXA_MIN, quedaMinima = QUEDA_DESTAQUE_PCT } = opts;
    const validos = (destinos || []).filter(exibivel);
    const porPreco = (a, b) => a.preco - b.preco;

    const lazer = validos.filter(ehLazer);
    const lazerComQueda = lazer
        .filter((d) => temQueda(d, quedaMinima))
        .sort((a, b) => a.variacao.percentual - b.variacao.percentual || porPreco(a, b));
    const lazerSemQueda = lazer.filter((d) => !temQueda(d, quedaMinima)).sort(porPreco);
    const turisticas = validos.filter((d) => !ehLazer(d) && ehTuristica(d)).sort(porPreco);
    const outros = validos.filter((d) => !ehLazer(d) && !ehTuristica(d)).sort(porPreco);

    const faixa = [];
    const vistos = new Set();
    const adicionar = (lista, limite) => {
        for (const d of lista) {
            if (faixa.length >= limite) return;
            const chave = chaveCidade(d);
            if (vistos.has(chave)) continue;
            vistos.add(chave);
            faixa.push({ ...d, nome: nomeExibicao(d) });
        }
    };
    adicionar(lazerComQueda, max);
    adicionar(lazerSemQueda, max);
    adicionar(turisticas, max);
    adicionar(outros, min);
    return faixa;
}

// ============================================================
// BALÃO DA TRIPINHA
// A oferta é o primeiro card da faixa (mesma regra). O texto sai do mesmo
// objeto `variacao` do card: o número do balão é sempre o número do card.
// Devolve partes separadas para o HTML escapar e destacar cada uma.
// ============================================================
export function falaDoBalao(oferta) {
    if (!oferta || !(oferta.preco > 0)) return null;
    const periodo = fmtPeriodo(oferta.data_ida, oferta.data_volta);
    const v = oferta.variacao;
    let detalhe = null;
    if (v?.direcao === 'desceu' && v.diferenca) {
        const queda = `R$ ${fmt(Math.abs(v.diferenca))}`;
        detalhe = v.referencia === 'ontem'
            ? `Caiu ${queda} desde ontem.`
            : `Caiu ${queda} em relação à média dos últimos ${v.dias} dias.`;
    }
    return {
        nome: oferta.nome,
        preco: `R$ ${fmt(oferta.preco)}`,
        periodo,
        detalhe,
    };
}

// ============================================================
// PRÓXIMOS FERIADOS
// Só janelas de feriado que o cron do Escapadas já pesquisou para a origem.
// Sem snapshot ou sem destino recomendável, o feriado não aparece (nada de
// "em breve" com preço inventado).
// ============================================================
export function textoFolga(feriado) {
    if (!feriado) return '';
    if (feriado.diaSemana === 6 || feriado.diaSemana === 0 ||
        (feriado.folga === 0 && !feriado.estendeFimDeSemana)) {
        return 'cai no fim de semana';
    }
    if (feriado.folga === 0) return 'sem folga';
    return `com ${feriado.folga} dia${feriado.folga > 1 ? 's' : ''} de folga`;
}

export function feriadosDaHome(janelasComDados, origemSlug) {
    const base = origemSlug && origemSlug !== 'sao-paulo' ? `/escapadas/${origemSlug}` : '/escapadas';
    return (janelasComDados || [])
        .filter((j) => j.categoria === 'feriado' && j.snapshot)
        .map((j) => ({
            id: j.id,
            nome: j.feriado.nome,
            datas: j.rotuloDatas,
            noites: j.noites,
            diasAte: j.feriado.diasAte,
            folga: textoFolga({ ...j.feriado, diaSemana: diaSemanaISO(j.feriado.data) }),
            aPartirDe: menorPrecoRecomendado(j.snapshot.destinos),
            href: `${base}?janela=${encodeURIComponent(j.id)}`,
        }))
        .filter((f) => f.aPartirDe !== null);
}

function diaSemanaISO(iso) {
    const [y, m, d] = String(iso).split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
}

// ============================================================
// LINHA DE CREDIBILIDADE
// N = destinos gravados no snapshot da origem; hora = created_at da coleta,
// no fuso de Brasília. "hoje" só quando a coleta foi no dia de hoje.
// ============================================================
function partesBR(date) {
    const p = Object.fromEntries(
        new Intl.DateTimeFormat('pt-BR', {
            timeZone: FUSO_BR, year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).formatToParts(date).map((x) => [x.type, x.value])
    );
    return { dia: `${p.year}-${p.month}-${p.day}`, ddmm: `${p.day}/${p.month}`, hora: Number(p.hour), minuto: p.minute };
}

export function credibilidade(snapshot, agora = new Date()) {
    if (!snapshot) return null;
    const total = Number(snapshot.total_destinos) || (snapshot.destinos || []).length;
    if (!total) return null;
    const coleta = snapshot.created_at ? new Date(snapshot.created_at) : null;
    if (!coleta || Number.isNaN(coleta.getTime())) return { total, hoje: false, quando: null };
    const c = partesBR(coleta);
    const h = partesBR(agora);
    const hora = `${c.hora}h${c.minuto === '00' ? '' : c.minuto}`;
    const hoje = c.dia === h.dia;
    return { total, hoje, quando: hoje ? `atualizado às ${hora}` : `atualizado em ${c.ddmm} às ${hora}` };
}

// ============================================================
// CACHE DO CDN
// Até 6 h (como as páginas SSR), mas nunca além da meia-noite de Brasília:
// "hoje", "em N dias" e a lista de feriados mudam na virada do dia.
// ============================================================
export function segundosDeCache(agora = new Date(), maximo = 21600) {
    const p = partesBR(agora);
    const segundosDoDia = p.hora * 3600 + Number(p.minuto) * 60 + agora.getUTCSeconds();
    const ateMeiaNoite = 86400 - segundosDoDia;
    return Math.max(60, Math.min(maximo, ateMeiaNoite));
}

// Percentual para o selo do card (mesma formatação das outras páginas)
export function seloQueda(d) {
    return d.variacao?.direcao === 'desceu' ? `${fmtPct(d.variacao.percentual)}%` : null;
}
