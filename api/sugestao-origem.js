// api/sugestao-origem.js - BENETRIP SUGESTÃO DE ORIGEM v1.0
// v1.0: devolve a origem provável do visitante e as datas do próximo feriado,
//       para o formulário do Descobrir Destinos já abrir preenchido.
//
// Não chama nenhuma API externa: a cidade vem do header x-vercel-ip-city
// (só IP no Brasil, só as 30 origens monitoradas, nome exato), ou do
// ?origem=XXX que o botão da home manda, e o feriado sai
// do mesmo calendário do Escapadas (feriadoEmDestaque + janelaDoFeriado).
// Cidade não reconhecida → origem null; o formulário fica em branco, como antes.
//
// Resposta: { origem: { codigo, nome, estado } | null,
//             feriado: { nome, data, ida, volta, noites, folga } | null }

import { origemDoVisitante, origemPorCodigo } from './_lib/origem-detectada.js';
import { feriadoEmDestaque, janelaDoFeriado } from './_lib/feriados.js';
import { hojeISO } from './_lib/escapadas-shared.js';

export function montarSugestao({ codigo, cidade, pais, hoje }) {
    // ?origem=XXX (vindo do botão da home) vale mais que o IP
    const o = origemPorCodigo(codigo) || origemDoVisitante({ cidade, pais });
    const f = feriadoEmDestaque(hoje);
    let feriado = null;
    if (f) {
        const j = janelaDoFeriado(f);
        feriado = { nome: f.nome, data: f.data, ida: j.ida, volta: j.volta, noites: j.noites, folga: j.folga };
    }
    return {
        origem: o ? { codigo: o.codigo, nome: o.nome, estado: o.estado } : null,
        feriado,
    };
}

export default function handler(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return res.status(405).json({ erro: 'Método não permitido' });
    }
    // Depende do IP de quem pede: não pode ficar no cache compartilhado.
    res.setHeader('Cache-Control', 'private, no-store');
    try {
        return res.status(200).json(montarSugestao({
            codigo: req.query?.origem,
            cidade: req.headers['x-vercel-ip-city'],
            pais: req.headers['x-vercel-ip-country'],
            hoje: hojeISO(),
        }));
    } catch (e) {
        console.error('[sugestao-origem]', e);
        return res.status(200).json({ origem: null, feriado: null });
    }
}
