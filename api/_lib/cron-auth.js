// api/_lib/cron-auth.js - Autenticação das rotas internas por CRON_SECRET v1.0
// v1.0: falha fechada. Sem CRON_SECRET definida, a rota responde 503 e não
//       faz nada; com a variável, exige igualdade exata no cabeçalho
//       "Authorization: Bearer <segredo>" ou no parâmetro ?key=<segredo>.
//       A comparação é em tempo constante (timingSafeEqual).

import { timingSafeEqual } from 'node:crypto';

function iguais(recebido, esperado) {
    if (typeof recebido !== 'string' || recebido.length === 0) return false;
    const a = Buffer.from(recebido, 'utf8');
    const b = Buffer.from(esperado, 'utf8');
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
}

// Devolve { ok: true } ou { ok: false, status, erro }.
export function verificarCronSecret(req, segredo = process.env.CRON_SECRET) {
    if (typeof segredo !== 'string' || segredo.length === 0) {
        return { ok: false, status: 503, erro: 'Serviço indisponível: autenticação não configurada' };
    }
    const cabecalho = req?.headers?.authorization;
    const chave = req?.query?.key;
    const porCabecalho = typeof cabecalho === 'string' && cabecalho.startsWith('Bearer ')
        && iguais(cabecalho.slice(7), segredo);
    const porChave = iguais(typeof chave === 'string' ? chave : '', segredo);
    if (porCabecalho || porChave) return { ok: true };
    return { ok: false, status: 401, erro: 'Não autorizado' };
}
