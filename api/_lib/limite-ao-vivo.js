// api/_lib/limite-ao-vivo.js - BENETRIP LIMITE DA BUSCA AO VIVO v1.0
// v1.0: teto diário da busca em tempo real das páginas de preço, por IP e no
//       total do dia, separado por página. Cada busca de /destinos-baratos
//       custa ~6-7 chamadas à SearchAPI; cada janela de /escapadas, 1-2.
//
// Contagem na tabela busca_ao_vivo_uso (supabase-setup-busca-ao-vivo.sql),
// escrita com a service role. O IP não é gravado: vai só um hash com sal.
//
// Limites ajustáveis sem deploy, nas variáveis de ambiente da Vercel:
//   LIMITE_AO_VIVO_DESTINOS_BARATOS_IP / LIMITE_AO_VIVO_DESTINOS_BARATOS_TOTAL
//   LIMITE_AO_VIVO_ESCAPADAS_IP        / LIMITE_AO_VIVO_ESCAPADAS_TOTAL
//
// Se o Supabase falhar ou a tabela não existir, a busca segue liberada (e o
// erro vai para o log): o limite protege o custo, não pode derrubar a página.

import { createHash } from 'crypto';

export const LIMITES_PADRAO = {
    'destinos-baratos': { porIp: 10, total: 200 },
    escapadas: { porIp: 30, total: 400 },
};

export function limitesDe(pagina, env = process.env) {
    const padrao = LIMITES_PADRAO[pagina];
    if (!padrao) throw new Error(`Página sem limite configurado: ${pagina}`);
    const prefixo = `LIMITE_AO_VIVO_${pagina.replace(/-/g, '_').toUpperCase()}`;
    const num = (valor, reserva) => {
        const n = parseInt(valor, 10);
        return Number.isFinite(n) && n >= 0 ? n : reserva;
    };
    return {
        porIp: num(env[`${prefixo}_IP`], padrao.porIp),
        total: num(env[`${prefixo}_TOTAL`], padrao.total),
    };
}

export function ipDaRequisicao(req) {
    const encaminhado = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
    return encaminhado || String(req?.headers?.['x-real-ip'] || '').trim() || 'desconhecido';
}

export function hashIp(ip, sal) {
    return createHash('sha256').update(`${sal}|${ip}`).digest('hex').slice(0, 32);
}

// Dia no horário de Brasília (UTC-3, sem horário de verão desde 2019)
export function diaBrasilia(agora = new Date()) {
    return new Date(agora.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

async function contar(fetchImpl, base, headers, filtro) {
    const r = await fetchImpl(`${base}?${filtro}&select=id`, {
        method: 'HEAD',
        headers: { ...headers, Prefer: 'count=exact' },
    });
    if (!r.ok) throw new Error(`Supabase respondeu ${r.status} na contagem`);
    const total = parseInt(String(r.headers.get('content-range') || '').split('/')[1], 10);
    if (!Number.isFinite(total)) throw new Error('Supabase não devolveu a contagem');
    return total;
}

/**
 * Confere o limite e, se couber, registra a busca.
 * @returns {Promise<{ permitido: boolean, motivo?: 'ip'|'total', contado: boolean }>}
 */
export async function verificarERegistrar({ pagina, req, origem, env = process.env, fetchImpl = fetch, agora = new Date() }) {
    const { porIp, total } = limitesDe(pagina, env);
    const url = env.NEXT_PUBLIC_SUPABASE_URL;
    const chave = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !chave) {
        console.error('[limite-ao-vivo] Supabase não configurado: busca liberada sem contagem');
        return { permitido: true, contado: false };
    }

    const base = `${url}/rest/v1/busca_ao_vivo_uso`;
    const headers = { apikey: chave, Authorization: `Bearer ${chave}` };
    const dia = diaBrasilia(agora);
    const ipHash = hashIp(ipDaRequisicao(req), env.CRON_SECRET || '');

    try {
        const [doIp, doDia] = await Promise.all([
            contar(fetchImpl, base, headers, `dia=eq.${dia}&pagina=eq.${pagina}&ip_hash=eq.${ipHash}`),
            contar(fetchImpl, base, headers, `dia=eq.${dia}&pagina=eq.${pagina}`),
        ]);
        if (doIp >= porIp) return { permitido: false, motivo: 'ip', contado: false };
        if (doDia >= total) return { permitido: false, motivo: 'total', contado: false };

        const r = await fetchImpl(base, {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
            body: JSON.stringify({ dia, pagina, ip_hash: ipHash, origem: String(origem || '').slice(0, 20) }),
        });
        if (!r.ok) throw new Error(`Supabase respondeu ${r.status} no registro`);
        return { permitido: true, contado: true };
    } catch (err) {
        console.error(`[limite-ao-vivo] ${err.message}: busca liberada sem contagem`);
        return { permitido: true, contado: false };
    }
}

export const MENSAGEM_LIMITE = 'A busca em tempo real chegou ao limite de hoje. As cidades com preços diários continuam valendo.';
